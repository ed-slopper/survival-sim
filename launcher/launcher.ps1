# Adrift launcher (Windows PowerShell 5.1, no installs needed)
#  1. Detects hardware (CPU, RAM, GPU, VRAM, disk)
#  2. Picks a local model tier from launcher/models.json
#  3. Checks Ollama; offers to install it (winget) - asks first
#  4. Starts the Ollama server if it is not running
#  5. Offers to download the chosen model - asks first, shows size
#  6. Serves the game on http://localhost:8765 and opens the browser
#     - /api/status        hardware + model + ollama info
#     - /api/save  (POST)  writes saves/save.json (human/AI readable)
#     - /api/load          reads saves/save.json
#     - /ollama/*          proxy to the local Ollama API (avoids CORS issues)
param(
  [int]$Port = 8765,
  [string]$Model = "",      # force a model tag, e.g. -Model qwen3:8b
  [switch]$NoBrowser,
  [switch]$SkipSetup        # never install or download anything (testing)
)

$ErrorActionPreference = "Stop"
$Root    = Split-Path -Parent $PSScriptRoot
$GameDir = Join-Path $Root "game"
$SaveDir = Join-Path $Root "saves"
$OllamaUrl = "http://127.0.0.1:11434"
if (-not (Test-Path $SaveDir)) { New-Item -ItemType Directory -Path $SaveDir | Out-Null }

function Write-Step($t) { Write-Host ""; Write-Host "== $t" -ForegroundColor Cyan }
function Ask-YesNo($q) {
  $a = Read-Host "$q [Y/n]"
  return ($a -eq "" -or $a -match "^(y|yes)$")
}

# ---------------------------------------------------------------- hardware
Write-Step "Checking hardware"
$hw = [ordered]@{ os = ""; cpu = ""; cores = 0; threads = 0; ramGB = 0; gpus = @(); vramGB = 0; diskFreeGB = 0 }
try {
  $os = Get-CimInstance Win32_OperatingSystem
  $hw.os = "$($os.Caption) $($os.OSArchitecture)"
  $cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
  $hw.cpu = $cpu.Name.Trim(); $hw.cores = $cpu.NumberOfCores; $hw.threads = $cpu.NumberOfLogicalProcessors
  $hw.ramGB = [math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1GB, 1)
} catch { Write-Host "  (some CPU/RAM info unavailable)" }

$gpus = @()
# NVIDIA: nvidia-smi gives exact VRAM
$smi = Get-Command nvidia-smi -ErrorAction SilentlyContinue
if ($smi) {
  try {
    $lines = & nvidia-smi --query-gpu=name,memory.total --format=csv,noheader,nounits 2>$null
    foreach ($l in $lines) {
      $p = $l -split ","
      if ($p.Count -ge 2) { $gpus += [ordered]@{ name = $p[0].Trim(); vramGB = [math]::Round([double]$p[1].Trim() / 1024, 1); vendor = "NVIDIA" } }
    }
  } catch {}
}
# Everything else (AMD / Intel): registry has the real 64-bit VRAM size (WMI AdapterRAM caps at 4 GB)
if ($gpus.Count -eq 0) {
  try {
    $keys = Get-ChildItem "HKLM:\SYSTEM\ControlSet001\Control\Class\{4d36e968-e325-11ce-bfc1-08002be10318}" -ErrorAction SilentlyContinue
    foreach ($k in $keys) {
      $props = Get-ItemProperty $k.PSPath -ErrorAction SilentlyContinue
      if ($props -and $props.DriverDesc -and $props.'HardwareInformation.qwMemorySize') {
        $gb = [math]::Round([double]$props.'HardwareInformation.qwMemorySize' / 1GB, 1)
        $vendor = if ($props.DriverDesc -match "AMD|Radeon") { "AMD" } elseif ($props.DriverDesc -match "Intel") { "Intel" } else { "Other" }
        $gpus += [ordered]@{ name = $props.DriverDesc; vramGB = $gb; vendor = $vendor }
      }
    }
  } catch {}
}
$hw.gpus = $gpus
# Integrated Intel GPUs share system RAM - do not count them as dedicated VRAM
$dedicated = $gpus | Where-Object { $_.vendor -ne "Intel" } | Sort-Object { $_.vramGB } -Descending | Select-Object -First 1
if ($dedicated) { $hw.vramGB = $dedicated.vramGB }
try { $hw.diskFreeGB = [math]::Round((Get-PSDrive ($Root.Substring(0,1))).Free / 1GB, 1) } catch {}

Write-Host ("  OS:    {0}" -f $hw.os)
Write-Host ("  CPU:   {0} ({1} cores / {2} threads)" -f $hw.cpu, $hw.cores, $hw.threads)
Write-Host ("  RAM:   {0} GB" -f $hw.ramGB)
foreach ($g in $gpus) { Write-Host ("  GPU:   {0} ({1} GB)" -f $g.name, $g.vramGB) }
if ($gpus.Count -eq 0) { Write-Host "  GPU:   none detected - CPU inference" }
Write-Host ("  Disk:  {0} GB free" -f $hw.diskFreeGB)

# ---------------------------------------------------------------- model choice
$tiers = (Get-Content (Join-Path $PSScriptRoot "models.json") -Raw | ConvertFrom-Json).tiers
$choice = $null
foreach ($t in $tiers) {
  if ($hw.vramGB -ge $t.minVramGB -and $hw.ramGB -ge $t.minRamGB) { $choice = $t; break }
}
if ($Model) { $choice = [pscustomobject]@{ model = $Model; sizeGB = 0; why = "forced with -Model" } }
Write-Step "Model choice"
Write-Host ("  {0}  (~{1} GB)  - {2}" -f $choice.model, $choice.sizeGB, $choice.why)

# ---------------------------------------------------------------- ollama
Write-Step "Checking Ollama"
function Test-Ollama { try { Invoke-RestMethod "$OllamaUrl/api/tags" -TimeoutSec 3 | Out-Null; return $true } catch { return $false } }
function Find-OllamaExe {
  $c = Get-Command ollama -ErrorAction SilentlyContinue
  if ($c) { return $c.Source }
  $p = Join-Path $env:LOCALAPPDATA "Programs\Ollama\ollama.exe"
  if (Test-Path $p) { return $p }
  return $null
}

$ollamaExe = Find-OllamaExe
$ollamaOk = Test-Ollama
if (-not $ollamaOk -and -not $ollamaExe -and -not $SkipSetup) {
  Write-Host "  Ollama is not installed. It runs the AI model locally (free, offline)." -ForegroundColor Yellow
  Write-Host "  Download is about 1 GB from ollama.com (via winget)."
  if (Ask-YesNo "  Install Ollama now?") {
    winget install --id Ollama.Ollama -e
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
    $ollamaExe = Find-OllamaExe
  } else {
    Write-Host "  Skipped. Install manually from https://ollama.com/download then run start.bat again."
  }
}
if (-not $ollamaOk -and $ollamaExe) {
  Write-Host "  Starting Ollama server..."
  Start-Process -FilePath $ollamaExe -ArgumentList "serve" -WindowStyle Hidden
  for ($i = 0; $i -lt 30 -and -not (Test-Ollama); $i++) { Start-Sleep -Milliseconds 500 }
  $ollamaOk = Test-Ollama
}
$installed = @()
if ($ollamaOk) {
  Write-Host "  Ollama is running." -ForegroundColor Green
  $installed = @((Invoke-RestMethod "$OllamaUrl/api/tags").models | ForEach-Object { $_.name })
  $has = $installed | Where-Object { $_ -eq $choice.model -or $_ -eq "$($choice.model):latest" }
  if (-not $has -and -not $SkipSetup) {
    Write-Host ("  Model {0} is not downloaded yet (~{1} GB, {2} GB free on disk)." -f $choice.model, $choice.sizeGB, $hw.diskFreeGB) -ForegroundColor Yellow
    if ($hw.diskFreeGB -gt 0 -and $hw.diskFreeGB -lt ($choice.sizeGB + 2)) {
      Write-Host "  Not enough disk space for this model." -ForegroundColor Red
    } elseif (Ask-YesNo "  Download it now?") {
      & $ollamaExe pull $choice.model
      $installed = @((Invoke-RestMethod "$OllamaUrl/api/tags").models | ForEach-Object { $_.name })
    }
  } else { Write-Host "  Model $($choice.model) is ready." -ForegroundColor Green }
} else {
  Write-Host "  Ollama not available - the game will load but cannot judge actions." -ForegroundColor Red
}

# ---------------------------------------------------------------- offline voice (whisper.cpp)
# Browser speech recognition sends audio to Google/Microsoft and fails in many browsers.
# whisper.cpp runs speech-to-text locally. Optional; asks first; ~150 MB.
Write-Step "Offline voice input"
$WhisperDir   = Join-Path $PSScriptRoot "whisper"
$WhisperModel = Join-Path $WhisperDir "ggml-base.en.bin"
$WhisperPort  = 8766
function Find-WhisperExe {
  if (-not (Test-Path $WhisperDir)) { return $null }
  $exe = Get-ChildItem $WhisperDir -Recurse -Filter "whisper-server.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
  if (-not $exe) { $exe = Get-ChildItem $WhisperDir -Recurse -Filter "server.exe" -ErrorAction SilentlyContinue | Select-Object -First 1 }
  if ($exe) { return $exe.FullName } else { return $null }
}
function Test-Whisper { try { Invoke-WebRequest "http://127.0.0.1:$WhisperPort/" -UseBasicParsing -TimeoutSec 2 | Out-Null; return $true } catch { return $false } }

$whisperExe = Find-WhisperExe
if ((-not $whisperExe -or -not (Test-Path $WhisperModel)) -and -not $SkipSetup -and -not (Test-Path (Join-Path $WhisperDir ".declined"))) {
  Write-Host "  Voice input can run fully offline with whisper.cpp (open source speech-to-text)."
  Write-Host "  Downloads: whisper.cpp from github.com/ggml-org (~10 MB) + English model from huggingface.co (~148 MB)."
  if (Ask-YesNo "  Set up offline voice now?") {
    try {
      [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
      $oldPP = $ProgressPreference; $ProgressPreference = "SilentlyContinue"   # PS 5.1 progress bar makes downloads 10x slower
      New-Item -ItemType Directory -Force -Path $WhisperDir | Out-Null
      if (-not $whisperExe) {
        # Tagged versions (v1.x) may ship without binaries; the Windows builds live in the build releases (bNNNN).
        # Take the newest release that actually has the plain CPU x64 zip.
        $rels = Invoke-RestMethod "https://api.github.com/repos/ggml-org/whisper.cpp/releases?per_page=20" -Headers @{ "User-Agent" = "adrift-launcher" }
        $rel = $null; $asset = $null
        foreach ($r in $rels) {
          $a = $r.assets | Where-Object { $_.name -eq "whisper-bin-x64.zip" } | Select-Object -First 1
          if ($a) { $rel = $r; $asset = $a; break }
        }
        if (-not $asset) { throw "no Windows x64 build found in the recent whisper.cpp releases" }
        Write-Host "  Downloading $($asset.name) ($([math]::Round($asset.size/1MB,1)) MB) from $($rel.tag_name)..."
        $zip = Join-Path $WhisperDir $asset.name
        Invoke-WebRequest $asset.browser_download_url -OutFile $zip -UseBasicParsing
        Expand-Archive $zip -DestinationPath (Join-Path $WhisperDir "bin") -Force
        Remove-Item $zip
        $whisperExe = Find-WhisperExe
      }
      if (-not (Test-Path $WhisperModel)) {
        Write-Host "  Downloading English speech model (~148 MB)..."
        Invoke-WebRequest "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin" -OutFile $WhisperModel -UseBasicParsing
      }
      $ProgressPreference = $oldPP
      Write-Host "  Offline voice installed." -ForegroundColor Green
    } catch {
      Write-Host "  Offline voice setup failed: $($_.Exception.Message)" -ForegroundColor Red
    }
  } else {
    New-Item -ItemType Directory -Force -Path $WhisperDir | Out-Null
    New-Item -ItemType File -Force -Path (Join-Path $WhisperDir ".declined") | Out-Null
    Write-Host "  Skipped (won't ask again; delete launcher\whisper\.declined to be asked again). Browser voice will be used."
  }
}
$whisperOk = Test-Whisper
if (-not $whisperOk -and $whisperExe -and (Test-Path $WhisperModel)) {
  $threads = [math]::Max(2, [math]::Min(8, [int]$hw.threads - 2))
  Start-Process -FilePath $whisperExe -ArgumentList "-m `"$WhisperModel`" --host 127.0.0.1 --port $WhisperPort -t $threads" -WindowStyle Hidden -WorkingDirectory (Split-Path $whisperExe)
  for ($i = 0; $i -lt 30 -and -not (Test-Whisper); $i++) { Start-Sleep -Milliseconds 500 }
  $whisperOk = Test-Whisper
}
if ($whisperOk) { Write-Host "  Offline voice ready (whisper.cpp on port $WhisperPort)." -ForegroundColor Green }
elseif ($whisperExe) { Write-Host "  whisper.cpp is installed but did not start - browser voice will be used." -ForegroundColor Yellow }
else { Write-Host "  Using browser voice (needs Chrome or Edge, online)." }

# ---------------------------------------------------------------- optional local image generation (stable-diffusion.cpp)
# Not downloaded automatically. To enable: put sd-server.exe (+ its dlls) from a stable-diffusion.cpp Windows release
# into launcher\imagegen\ and one model file (.gguf / .safetensors) into launcher\imagegen\models\ - see STARSHIP_DESIGN.md.
# Extra flags (split models, --offload-to-cpu, ...) can go in launcher\imagegen\args.txt.
Write-Step "Image generation (optional)"
$SdDir  = Join-Path $PSScriptRoot "imagegen"
$SdPort = 8767
function Test-Sd { try { Invoke-WebRequest "http://127.0.0.1:$SdPort/sdapi/v1/options" -UseBasicParsing -TimeoutSec 2 | Out-Null; return $true } catch { return $false } }
$sdOk = Test-Sd
$sdExe = if (Test-Path $SdDir) { Get-ChildItem $SdDir -Recurse -Filter "sd-server.exe" -ErrorAction SilentlyContinue | Select-Object -First 1 } else { $null }
$sdModel = if (Test-Path (Join-Path $SdDir "models")) { Get-ChildItem (Join-Path $SdDir "models") -File -Include *.gguf, *.safetensors, *.ckpt -Recurse | Select-Object -First 1 } else { $null }
if (-not $sdOk -and $sdExe -and $sdModel) {
  $argsFile = Join-Path $SdDir "args.txt"
  $extra = if (Test-Path $argsFile) { (Get-Content $argsFile -Raw).Trim() } else { "--model `"$($sdModel.FullName)`"" }
  Start-Process -FilePath $sdExe.FullName -ArgumentList "--listen-ip 127.0.0.1 --listen-port $SdPort $extra" -WindowStyle Minimized -WorkingDirectory $sdExe.DirectoryName
  for ($i = 0; $i -lt 120 -and -not (Test-Sd); $i++) { Start-Sleep -Milliseconds 500 }
  $sdOk = Test-Sd
}
if ($sdOk) { Write-Host "  Image generation ready (stable-diffusion.cpp on port $SdPort)." -ForegroundColor Green }
elseif ($sdExe) { Write-Host "  sd-server.exe found but it did not start (model in launcher\imagegen\models?). Drawn placeholders will be used." -ForegroundColor Yellow }
else { Write-Host "  Not installed - games use emoji and drawn placeholder images. (See STARSHIP_DESIGN.md to enable.)" }

$status = [ordered]@{ hardware = $hw; model = $choice.model; modelWhy = $choice.why; installedModels = $installed; whisper = $whisperOk; imagegen = $sdOk }

# ---------------------------------------------------------------- web server
$mime = @{ ".html"="text/html; charset=utf-8"; ".js"="text/javascript; charset=utf-8"; ".css"="text/css; charset=utf-8";
           ".json"="application/json; charset=utf-8"; ".png"="image/png"; ".svg"="image/svg+xml"; ".ico"="image/x-icon" }

function Send-Bytes($ctx, [byte[]]$bytes, $type, [int]$code = 200) {
  $ctx.Response.StatusCode = $code
  $ctx.Response.ContentType = $type
  $ctx.Response.Headers.Add("Cache-Control", "no-store")
  $ctx.Response.ContentLength64 = $bytes.Length
  $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
  $ctx.Response.OutputStream.Close()
}
function Send-Text($ctx, $text, $type = "application/json; charset=utf-8", [int]$code = 200) {
  Send-Bytes $ctx ([System.Text.Encoding]::UTF8.GetBytes($text)) $type $code
}
function Read-Body($ctx) {
  $ms = New-Object System.IO.MemoryStream
  $ctx.Request.InputStream.CopyTo($ms)
  return $ms.ToArray()
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
$url = "http://localhost:$Port/"
Write-Step "Game running at $url  (close this window to stop)"
if (-not $NoBrowser) { Start-Process $url }

while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $path = $ctx.Request.Url.AbsolutePath
  try {
    if ($path -eq "/api/status") {
      $status.ollamaRunning = (Test-Ollama)
      $status.whisper = (Test-Whisper)
      $status.imagegen = (Test-Sd)
      if ($status.ollamaRunning) { $status.installedModels = @((Invoke-RestMethod "$OllamaUrl/api/tags").models | ForEach-Object { $_.name }) }
      Send-Text $ctx ($status | ConvertTo-Json -Depth 6)
    }
    elseif ($path -eq "/api/save" -and $ctx.Request.HttpMethod -eq "POST") {
      [System.IO.File]::WriteAllBytes((Join-Path $SaveDir "save.json"), (Read-Body $ctx))
      Send-Text $ctx '{"ok":true}'
    }
    elseif ($path -eq "/api/load") {
      $f = Join-Path $SaveDir "save.json"
      if (Test-Path $f) { Send-Bytes $ctx ([System.IO.File]::ReadAllBytes($f)) "application/json; charset=utf-8" }
      else { Send-Text $ctx '{"error":"no save"}' "application/json" 404 }
    }
    elseif ($path.StartsWith("/ollama/") -or $path.StartsWith("/whisper/") -or $path.StartsWith("/sd/")) {
      $target = if ($path.StartsWith("/ollama/")) { $OllamaUrl + $path.Substring(7) } elseif ($path.StartsWith("/sd/")) { "http://127.0.0.1:$SdPort" + $path.Substring(3) } else { "http://127.0.0.1:$WhisperPort" + $path.Substring(8) }
      $req = [System.Net.HttpWebRequest]::Create($target)
      $req.Method = $ctx.Request.HttpMethod
      $req.Timeout = 600000; $req.ReadWriteTimeout = 600000
      if ($req.Method -eq "POST") {
        $body = Read-Body $ctx
        $req.ContentType = if ($ctx.Request.ContentType) { $ctx.Request.ContentType } else { "application/json" }
        $req.ContentLength = $body.Length
        $rs = $req.GetRequestStream(); $rs.Write($body, 0, $body.Length); $rs.Close()
      }
      try { $resp = $req.GetResponse() } catch [System.Net.WebException] { $resp = $_.Exception.Response; if (-not $resp) { throw } }
      $ms = New-Object System.IO.MemoryStream
      $resp.GetResponseStream().CopyTo($ms)
      $rtype = if ($resp.ContentType) { $resp.ContentType } else { "application/json; charset=utf-8" }
      Send-Bytes $ctx $ms.ToArray() $rtype ([int]$resp.StatusCode)
      $resp.Close()
    }
    else {
      if ($path -eq "/") { $path = "/menu.html" }
      if ($path.EndsWith("/")) { $path += "index.html" }
      $file = [System.IO.Path]::GetFullPath((Join-Path $GameDir ($path.TrimStart("/") -replace "/", "\")))
      if (-not $file.StartsWith([System.IO.Path]::GetFullPath($GameDir)) -or -not (Test-Path $file -PathType Leaf)) {
        Send-Text $ctx "not found" "text/plain" 404
      } else {
        $ext = [System.IO.Path]::GetExtension($file).ToLower()
        $type = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { "application/octet-stream" }
        Send-Bytes $ctx ([System.IO.File]::ReadAllBytes($file)) $type
      }
    }
  } catch {
    Write-Host "  request error on $path : $($_.Exception.Message)" -ForegroundColor DarkYellow
    try { Send-Text $ctx ('{"error":' + ($_.Exception.Message | ConvertTo-Json) + '}') "application/json" 500 } catch {}
  }
}
