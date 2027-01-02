# run.ps1: the tests of the six languages. Start it with:  pwsh tests/run.ps1
#  texts    every text exists in all six languages; also makes REVIEW-en.md, REVIEW-uk.md, REVIEW-ckb.md and REVIEW-fa.md again
#  desktop  switching between the languages, right-to-left for Arabic, Kurdish and Persian, the contact icons, day and night
#  phone    only load for their own language, a hidden language is not in the menu
#  header   the top bar on eight screens in six languages, the menu with the flags
#  tip      the tip about the six languages: once, after the tour
# Every part also checks that the console is clean. They run at the same time; one part alone:  pwsh tests/run.ps1 phone
param([ValidateSet("", "texts", "desktop", "phone", "header", "tip")][string]$Part)
if (-not $Part) {
  $file = $PSCommandPath
  $results = "texts", "desktop", "phone", "header", "tip" | ForEach-Object -ThrottleLimit 3 -Parallel { $lines = pwsh -NoProfile -File $using:file $_; @{ Wrong = $LASTEXITCODE; Lines = $lines } }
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
$port = @{ texts = 8790; desktop = 8791; phone = 8792; header = 8793; tip = 8794 }[$Part]
$site = Start-Site $port; $edge = Start-Edge ($port + 600)
try {
  if ($Part -eq "phone") { Set-Screen $edge 390 844 $true } else { Set-Screen $edge 1280 900 $false }
  Open-Page $edge $site.Url
  if ($Part -eq "texts") {
    $texts = Invoke-Page $edge ([IO.File]::ReadAllText("$PSScriptRoot/texts.js")) | ConvertFrom-Json
    Test "all $($texts.count) texts exist in six languages" $texts.problems
    foreach ($lang in "en", "uk", "ckb", "fa") { [IO.File]::WriteAllText("$Root/REVIEW-$lang.md", $texts.reviews.$lang) }
    Test "a missing translation shows the Dutch text" $(if ((Invoke-Page $edge "translated('Een nieuwe zin', 'ckb')") -ne "Een nieuwe zin") { "it does not" })
  } elseif ($Part -eq "tip") {
    # The tip about the languages: not together with the tour, once, in the language of the page
    $tip = "document.getElementById('langHint')"
    Test "the tip waits for the tour" $(if ((Invoke-Page $edge "new Promise(d => setTimeout(d, 1800)).then(() => !!document.querySelector('#tour[open]') && $tip.hidden)") -ne $true) { "it does not" })
    Test "the tip comes after the tour" $(if ((Invoke-Page $edge "document.getElementById('tour').close(); new Promise(d => setTimeout(d, 900)).then(() => $tip.innerText.trim())") -ne "Deze site is er in 6 talen. Kies hier je taal.") { "it does not" })
    Test "the close button closes the tip" $(if ((Invoke-Page $edge "document.getElementById('langHintClose').click(); $tip.hidden") -ne $true) { "it does not" })
    Open-Page $edge $site.Url
    Test "the tip does not come back" $(if ((Invoke-Page $edge "new Promise(d => setTimeout(d, 2200)).then(() => $tip.hidden && !document.querySelector('#tour'))") -ne $true) { "it does" })
    [void](Invoke-Page $edge $functions)
    foreach ($lang in $languages) {
      [void](Invoke-Page $edge "languageTest.choose('$lang').then(() => localStorage.removeItem('langHint'))")
      Set-Screen $edge 320 640 $true
      Open-Page $edge $site.Url
      [void](Invoke-Page $edge $functions)
      Test "the tip in $lang fits on a small phone and goes away with another language" (Invoke-Page $edge "languageTest.wait(1700).then(async () => { const box = $tip.getBoundingClientRect(), found = [], words = t('langHint'); if (!box.width || box.left < 0 || box.right > innerWidth) found.push('not on the screen'); if (!$tip.innerText.includes(words) || ('$lang' !== 'nl' && words === I18N.nl.langHint)) found.push('other text: ' + $tip.innerText); await languageTest.choose('$lang' === 'nl' ? 'en' : 'nl'); if (!$tip.hidden) found.push('still there'); return found; })")
    }
  } elseif ($Part -eq "header") {
    [void](Invoke-Page $edge "localStorage.setItem('tour', '1')")
    Open-Page $edge $site.Url
    [void](Invoke-Page $edge $functions)
    foreach ($size in "320 640", "360 740", "390 844", "601 900", "820 1180", "1240 900", "1241 900", "1440 900") {
      $w, $h = [int[]]$size.Split(" ")
      Set-Screen $edge $w $h ($w -lt 900)
      Test "top bar at $w pixels" ($languages | ForEach-Object { Invoke-Page $edge "languageTest.choose('$_').then(async () => { const a = await languageTest.header('$_', '$w'); document.getElementById('themeBtn').click(); return [...a, ...await languageTest.header('$_', '$w other theme')]; })" })
    }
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
    [void](Invoke-Page $edge "languageTest.choose('uk').then(() => { LANGUAGES.uk.visible = false; setLanguage('uk'); })")
    Test "a hidden language is not in the menu and becomes Dutch" $(if ((Invoke-Page $edge "document.documentElement.lang + [...document.querySelectorAll('#langMenu button')].map(b => b.dataset.lang)") -ne "nlnl,ar,en,ckb,fa") { "it is still there" })
  }
  Test "clean console" $edge.Problems
} finally { Stop-Edge $edge; $site.Listener.Stop() }
exit $Wrong
