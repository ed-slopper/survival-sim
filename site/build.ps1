# Makes the AI RPG website (https://ed-slopper.github.io/ai-rpg/) from the game's own files.
# Usage: powershell -File site/build.ps1 [-Out folder]   then commit and push that folder.
param([string]$Out = "D:\idea\ai-rpg")
$ErrorActionPreference = "Stop"
$site = $PSScriptRoot; $game = Join-Path (Split-Path $site) "game"; $utf8 = New-Object Text.UTF8Encoding $false
New-Item -ItemType Directory -Force "$Out\js", "$Out\css" | Out-Null
$js = "dream", "dreammap", "dreamland", "dreamworld", "dreambody", "dreamdice", "dreamplan", "dreamroom3d", "dreamsound", "sound", "voice", "imagegen"
foreach ($n in $js) { Copy-Item "$game\js\$n.js" "$Out\js\$n.js" -Force }
$d = [IO.File]::ReadAllText("$Out\js\dream.js"); foreach ($s in "Pictures are off.", "choose or download one in ⚙ (Ollama must be running)", "Using a Windows voice.") { if (-not $d.Contains($s)) { throw "dream.js changed: no '$s'" } }
[IO.File]::WriteAllText("$Out\js\dream.js", $d.Replace("Pictures are off.", "").Replace("choose or download one in ⚙ (Ollama must be running)", "click 🧠 at the top to choose one").Replace("Using a Windows voice.", "Using a voice built into your computer."), $utf8)
Copy-Item "$game\css\dream.css" "$Out\css\dream.css" -Force
Copy-Item "$site\site.js", "$site\worker.js" "$Out\js" -Force; Copy-Item "$site\site.css" "$Out\css" -Force; Copy-Item "$site\README.md" $Out -Force
if (Test-Path "$site\preview.jpg") { Copy-Item "$site\preview.jpg" $Out -Force }
[IO.File]::WriteAllText("$Out\.nojekyll", "", $utf8)
$h = [IO.File]::ReadAllText("$game\dream.html").Replace("`r`n", "`n")
function Swap($a, $b) { if (([regex]::Matches($script:h, [regex]::Escape($a))).Count -ne 1) { throw "dream.html changed: can't find '$a'" }; $script:h = $script:h.Replace($a, $b) }
$h = [regex]::Replace($h, "<title>.*?</title>", "<title>AI RPG - describe any world and play in it</title>`n<meta name=`"description`" content=`"An AI game master in your browser: describe any world, explore its maps, walk its rooms in 3D. Runs on your own graphics card.`">`n<meta property=`"og:title`" content=`"AI RPG`">`n<meta property=`"og:description`" content=`"Describe any world and play in it. The AI runs in your browser.`">`n<meta property=`"og:image`" content=`"https://ed-slopper.github.io/ai-rpg/preview.jpg`">`n<meta name=`"twitter:card`" content=`"summary_large_image`">")
Swap "</head>" "<link rel=`"stylesheet`" href=`"css/site.css`">`n<script src=`"js/site.js`"></script>`n</head>"
Swap '  <button id="gear"' "  <button id=`"aiBtn`" title=`"Choose where the story AI runs`">🧠</button>`n  <button id=`"gear`""
Swap '<div id="tip" class="hidden"></div>' ('<div id="tip" class="hidden"></div>' + "`n" + [IO.File]::ReadAllText("$site\welcome.html").TrimEnd())
# settings that need the launcher
foreach ($id in "pics", "res", "cont", "img", "vis", "sndSel", "musSel") { $n = 0; $h = [regex]::Replace($h, "<label class=`"row`">(?=[^\n]*id=`"$id`")", { $script:n++; '<label class="row full-only">' }); if ($script:n -ne 1) { throw "no setting '$id'" }; $script:n = 0 }
foreach ($id in "imgNote", "visNote", "sndNote", "musNote") { Swap "<div id=`"$id`" class=`"note`">" "<div id=`"$id`" class=`"note full-only`">" }
Swap '<h3>Picture style</h3>' '<h3 class="full-only">Picture style</h3>'; Swap '<div class="row"><select id="styleSel"' '<div class="row full-only"><select id="styleSel"'; Swap '<textarea id="styleText"' '<textarea class="full-only" id="styleText"'
Swap '<h3>Picture</h3>' '<h3 class="full-only">Picture</h3>'
Swap '<button id="regen" type="button" class="primary"' '<button id="regen" type="button" class="primary full-only"'
$h = [regex]::Replace($h, "<small>(Continuity: how much)", '<small class="full-only">$1'); $h = [regex]::Replace($h, " The vision AI looks at each picture to place the clickable rings exactly\.", "")
Swap 'Windows voice (no download)' 'Built-in voice (no download)'
$h = $h.Replace("each one is a file in the game's saves\airpg folder, pictures included; autosaved every 5 turns", "kept in this browser; autosaved every 5 turns. Save a copy to be safe")
[IO.File]::WriteAllText("$Out\index.html", $h, $utf8); "built $Out"
