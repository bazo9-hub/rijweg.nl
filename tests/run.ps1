# run.ps1: the tests of the six languages. Start it with:  pwsh tests/run.ps1
#  texts    every text exists in all six languages; also makes REVIEW-en.md, REVIEW-uk.md, REVIEW-ckb.md and REVIEW-fa.md again
#  desktop  switching between the languages, right-to-left for Arabic, Kurdish and Persian, the contact icons, day and night
#  phone    only load for their own language, a hidden language is not in the menu
# Every part also checks that the console is clean. They run at the same time; one part alone:  pwsh tests/run.ps1 phone
param([ValidateSet("", "texts", "desktop", "phone")][string]$Part)
if (-not $Part) {
  $file = $PSCommandPath
  $results = "texts", "desktop", "phone" | ForEach-Object -Parallel { $lines = pwsh -NoProfile -File $using:file $_; @{ Wrong = $LASTEXITCODE; Lines = $lines } }
  $results | ForEach-Object { $_.Lines | ForEach-Object { Write-Host $_ } }
  if ($results | Where-Object { $_.Wrong }) { Write-Host "Some tests are wrong"; exit 1 }
  Write-Host "All tests are ok"; exit 0
}
. "$PSScriptRoot/edge.ps1"
$script:Wrong = 0
function Test([string]$name, $problems) {
  $problems = @($problems | Where-Object { $_ })
  if ($problems) { $script:Wrong++; "WRONG  $Part`: $name"; $problems | Select-Object -First 40 | ForEach-Object { "       $_" }; if ($problems.Count -gt 40) { "       ... $($problems.Count) in all" } }
  else { "ok     $Part`: $name" }
}
$languages = "nl", "ar", "en", "uk", "ckb", "fa"
$functions = [IO.File]::ReadAllText("$PSScriptRoot/switch.js")
$port = @{ texts = 8790; desktop = 8791; phone = 8792 }[$Part]
$site = Start-Site $port; $edge = Start-Edge ($port + 600)
try {
  if ($Part -eq "phone") { Set-Screen $edge 390 844 $true } else { Set-Screen $edge 1280 900 $false }
  Open-Page $edge $site.Url
  if ($Part -eq "texts") {
    $texts = Invoke-Page $edge ([IO.File]::ReadAllText("$PSScriptRoot/texts.js")) | ConvertFrom-Json
    Test "all $($texts.count) texts exist in six languages" $texts.problems
    foreach ($lang in "en", "uk", "ckb", "fa") { [IO.File]::WriteAllText("$Root/REVIEW-$lang.md", $texts.reviews.$lang) }
    Test "a missing translation shows the Dutch text" $(if ((Invoke-Page $edge "translated('Een nieuwe zin', 'ckb')") -ne "Een nieuwe zin") { "it does not" })
  } else {
    Test "Dutch is the default" $(if ((Invoke-Page $edge "document.documentElement.lang + document.documentElement.dir + currentLang()") -ne "nlltrnl") { "it is not" })
    [void](Invoke-Page $edge $functions)
    foreach ($lang in $languages) { Test "switch to $lang and use the site" (Invoke-Page $edge "languageTest.choose('$lang').then(() => languageTest.tour('$lang'))") }
    # From every language to other ones
    $order = "fa", "ckb", "fa", "nl", "fa", "ar", "fa", "uk", "fa", "en", "fa", "ckb", "nl", "uk", "ar", "ckb", "en", "nl", "ar", "en", "ckb", "ar", "uk", "nl", "en", "uk", "ckb"
    Test "switch between all languages" ($order | ForEach-Object { Invoke-Page $edge "languageTest.choose('$_').then(() => [...languageTest.state('$_'), ...languageTest.look('$_', 'home, switched to $_')])" })
    foreach ($lang in $languages) {
      [void](Invoke-Page $edge "languageTest.choose('$lang')")
      Open-Page $edge $site.Url
      [void](Invoke-Page $edge $functions)
      $files = Invoke-Page $edge "document.fonts.ready.then(() => languageTest.wait(300)).then(() => performance.getEntriesByType('resource').filter(r => r.initiatorType !== 'other' && /lang\/(en|uk|ckb|fa)|noto-/.test(r.name)).map(r => r.name.split('/').pop()).sort().join())"
      $want = @{ nl = ""; ar = ""; en = "en.js"; uk = "noto-cyrillic.woff2,uk.js"; ckb = "ckb.js,noto-arabic.woff2"; fa = "fa.js,noto-arabic.woff2" }[$lang]
      Test "$lang is remembered, only its own files load" @((Invoke-Page $edge "[...languageTest.state('$lang'), ...languageTest.look('$lang', 'home after loading')]"), $(if ("$files" -ne $want) { "files: $files" }))
    }
    [void](Invoke-Page $edge "languageTest.choose('uk').then(() => { LANGUAGES.uk.visible = false; hideLanguages(); setLanguage('uk'); })")
    Test "a hidden language is not in the menu and becomes Dutch" $(if ((Invoke-Page $edge "document.documentElement.lang + [...document.getElementById('langPicker').options].map(o => o.value)") -ne "nlnl,ar,en,ckb,fa") { "it is still there" })
  }
  Test "clean console" $edge.Problems
} finally { Stop-Edge $edge; $site.Listener.Stop() }
exit $Wrong
