# edge.ps1: opens the site in Microsoft Edge without a window, for the tests. Needs PowerShell 7 and Edge, nothing else.
# Start-Site serves this folder on localhost, Start-Edge opens a browser with an empty profile.

$Root = Split-Path $PSScriptRoot -Parent

function Start-Site([int]$Port) {
  $listener = [Net.HttpListener]::new()
  $listener.Prefixes.Add("http://localhost:$Port/")
  $listener.Start()
  $job = Start-ThreadJob -ThrottleLimit 20 -ArgumentList $listener, $Root {
    param($listener, $root)
    $types = @{ ".html" = "text/html; charset=utf-8"; ".js" = "text/javascript; charset=utf-8"; ".css" = "text/css; charset=utf-8"; ".json" = "application/json"; ".svg" = "image/svg+xml"
      ".png" = "image/png"; ".jpg" = "image/jpeg"; ".webp" = "image/webp"; ".woff2" = "font/woff2"; ".webmanifest" = "application/manifest+json"; ".txt" = "text/plain"; ".glb" = "model/gltf-binary" }
    while ($listener.IsListening) {
      try { $context = $listener.GetContext() } catch { break }
      $response = $context.Response
      try {
        $path = [Uri]::UnescapeDataString($context.Request.Url.AbsolutePath).TrimStart("/")
        if (-not $path) { $path = "index.html" }
        $file = [IO.Path]::GetFullPath((Join-Path $root $path))
        if ($file.StartsWith($root) -and [IO.File]::Exists($file)) {
          $bytes = [IO.File]::ReadAllBytes($file)
          $type = $types[[IO.Path]::GetExtension($file)]
          $response.ContentType = $type ? $type : "application/octet-stream"
          $response.Headers.Add("Last-Modified", [IO.File]::GetLastWriteTimeUtc($file).ToString("R"))
          $response.ContentLength64 = $bytes.Length
          if ($context.Request.HttpMethod -ne "HEAD") { $response.OutputStream.Write($bytes, 0, $bytes.Length) }
        } else { $response.StatusCode = 404 }
      } catch {} finally { try { $response.Close() } catch {} }
    }
  }
  @{ Listener = $listener; Job = $job; Url = "http://localhost:$Port/" }
}

function Start-Edge([int]$Port) {
  $exe = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
  if (-not $exe) { throw "Microsoft Edge was not found." }
  $user = Join-Path ([IO.Path]::GetTempPath()) "rijweg-test-$PID-$Port"
  $process = Start-Process $exe -PassThru -ArgumentList "--headless=new", "--remote-debugging-port=$Port", "--user-data-dir=`"$user`"", "--no-first-run", "--disable-extensions", "--mute-audio", "about:blank"
  $page = $null
  foreach ($try in 1..60) {
    try { $page = (Invoke-RestMethod "http://127.0.0.1:$Port/json") | Where-Object type -eq "page" | Select-Object -First 1 } catch {}
    if ($page) { break }
    Start-Sleep -Milliseconds 250
  }
  if (-not $page) { throw "Edge did not start." }
  $socket = [Net.WebSockets.ClientWebSocket]::new()
  $socket.ConnectAsync($page.webSocketDebuggerUrl, [Threading.CancellationToken]::None).Wait()
  $edge = @{ Process = $process; Socket = $socket; Id = 0; Problems = [Collections.Generic.List[string]]::new() }
  foreach ($domain in "Page", "Runtime", "Log", "Network") { [void](Send-Edge $edge "$domain.enable") }
  $edge
}

function Stop-Edge($edge) {
  try { [void](Send-Edge $edge "Browser.close") } catch {}
  if (-not $edge.Process.WaitForExit(5000)) { $edge.Process.Kill($true) }
}

# One command of the DevTools protocol. Messages for the console that come by are kept in Problems.
function Send-Edge($edge, [string]$method, $params = @{}) {
  $edge.Id++
  $id = $edge.Id
  $bytes = [Text.Encoding]::UTF8.GetBytes((@{ id = $id; method = $method; params = $params } | ConvertTo-Json -Depth 20 -Compress))
  $edge.Socket.SendAsync([ArraySegment[byte]]::new($bytes), "Text", $true, [Threading.CancellationToken]::None).Wait()
  $buffer = [byte[]]::new(1MB)
  while ($true) {
    $all = [IO.MemoryStream]::new()
    do {
      $part = $edge.Socket.ReceiveAsync([ArraySegment[byte]]::new($buffer), [Threading.CancellationTokenSource]::new(120000).Token).GetAwaiter().GetResult()
      $all.Write($buffer, 0, $part.Count)
    } until ($part.EndOfMessage)
    $message = [Text.Encoding]::UTF8.GetString($all.ToArray()) | ConvertFrom-Json -Depth 60
    if ($message.id -eq $id) {
      if ($message.error) { throw "$method : $($message.error.message)" }
      return $message.result
    }
    switch ($message.method) {
      "Runtime.exceptionThrown" { $edge.Problems.Add("exception: " + $message.params.exceptionDetails.exception.description + $message.params.exceptionDetails.text) }
      "Runtime.consoleAPICalled" { if ($message.params.type -in "error", "warning", "assert") { $edge.Problems.Add("console $($message.params.type): " + (($message.params.args | ForEach-Object { $_.value ?? $_.description }) -join " ")) } }
      "Log.entryAdded" { if ($message.params.entry.level -in "error", "warning") { $edge.Problems.Add("log: $($message.params.entry.text) $($message.params.entry.url)") } }
    }
  }
}

# Runs JavaScript in the page and gives back the value. A promise is awaited.
function Invoke-Page($edge, [string]$script) {
  $answer = Send-Edge $edge "Runtime.evaluate" @{ expression = $script; awaitPromise = $true; returnByValue = $true }
  if ($answer.exceptionDetails) { throw "In the page: " + $answer.exceptionDetails.exception.description + $answer.exceptionDetails.text }
  $answer.result.value
}

function Open-Page($edge, [string]$url) {
  [void](Send-Edge $edge "Page.navigate" @{ url = "about:blank" })
  [void](Send-Edge $edge "Page.navigate" @{ url = $url })
  foreach ($try in 1..120) {
    Start-Sleep -Milliseconds 150
    if (Invoke-Page $edge "location.href !== 'about:blank' && document.readyState === 'complete'") { return }
  }
  throw "The page did not load: $url"
}

function Set-Screen($edge, [int]$width, [int]$height, [bool]$phone) {
  [void](Send-Edge $edge "Emulation.setDeviceMetricsOverride" @{ width = $width; height = $height; deviceScaleFactor = 1; mobile = $phone })
}

function Save-Picture($edge, [string]$file) {
  $answer = Send-Edge $edge "Page.captureScreenshot" @{ format = "png" }
  [IO.File]::WriteAllBytes($file, [Convert]::FromBase64String($answer.data))
}
