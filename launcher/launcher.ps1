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
#     - /api/backup (POST) writes a dated copy to saves/backups; /api/reveal opens that folder in Explorer
#     - /ollama/*          proxy to the local Ollama API (avoids CORS issues)
param(
  [int]$Port = 8765,
  [string]$Model = "",      # force a model tag, e.g. -Model qwen3:8b
  [string]$ImageModel = "", # force an image tier from models.json, e.g. -ImageModel zimage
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
$cfg   = Get-Content (Join-Path $PSScriptRoot "models.json") -Raw | ConvertFrom-Json
$tiers = $cfg.tiers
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


# ---------------------------------------------------------------- Kev decision model (second opinion on what is possible)
# github.com/jaredpalmer/kev, Kev-0.8B on the processor (as fast as the GPU here, and leaves the GPU to Ollama / images). Installed in launcher\kev (Python + uv set up there); started if present.
Write-Step "Kev decision model"
$KevDir  = Join-Path $PSScriptRoot "kev"
$KevPort = 8009
function Test-Kev { try { Invoke-WebRequest "http://127.0.0.1:$KevPort/v1/models" -UseBasicParsing -TimeoutSec 2 | Out-Null; return $true } catch { return $false } }
$kevPy = Join-Path $KevDir ".venv\Scripts\python.exe"
$kevOk = (Test-Path (Join-Path $KevDir ".enabled")) -and (Test-Kev)
# Off for now: it only starts if launcher\kev\.enabled exists (create that file to turn Kev back on).
if (-not $kevOk -and (Test-Path $kevPy) -and (Test-Path (Join-Path $KevDir ".enabled"))) {
  $env:HF_HOME = Join-Path $KevDir ".hf"; $env:KEV_DTYPE = "fp32"; $env:PYTHONIOENCODING = "utf-8"; $env:HF_HUB_OFFLINE = "1"
  Start-Process -FilePath $kevPy -ArgumentList "-m kev.serve --run jaredpalmer/kev-0.8b --port $KevPort --host 127.0.0.1 --device cpu" -WindowStyle Hidden -WorkingDirectory $KevDir -RedirectStandardOutput (Join-Path $KevDir "kev-serve.log") -RedirectStandardError (Join-Path $KevDir "kev-serve.err")
  Write-Host "  Starting Kev-0.8B (about half a minute)..."
  for ($i = 0; $i -lt 60 -and -not (Test-Kev); $i++) { Start-Sleep -Seconds 1 }
  $kevOk = Test-Kev
}
if ($kevOk) { Write-Host "  Kev ready (port $KevPort) - it double-checks what the AI allows." -ForegroundColor Green }
elseif ((Test-Path $kevPy) -and -not (Test-Path (Join-Path $KevDir ".enabled"))) { Write-Host "  Kev is installed but turned off (create launcher\kev\.enabled to turn it on)." }
elseif (Test-Path $kevPy) { Write-Host "  Kev is installed but not up yet - see launcher\kev\kev-serve.err. Games work without it." -ForegroundColor Yellow }
else { Write-Host "  Not installed - games work without it." }
# ---------------------------------------------------------------- local image generation (stable-diffusion.cpp)
# Makes item icons and scene pictures. Optional; asks once; picks a model for this PC from models.json (imageTiers).
Write-Step "Image generation"
$SdDir    = Join-Path $PSScriptRoot "imagegen"
$SdBin    = Join-Path $SdDir "bin"
$SdModels = Join-Path $SdDir "models"
$SdPort   = 8767
function Test-Sd { try { Invoke-WebRequest "http://127.0.0.1:$SdPort/sdapi/v1/options" -UseBasicParsing -TimeoutSec 2 | Out-Null; return $true } catch { return $false } }
function Find-SdExe { if (Test-Path $SdDir) { $e = Get-ChildItem $SdDir -Recurse -Filter "sd-server.exe" -ErrorAction SilentlyContinue | Select-Object -First 1; if ($e) { return $e.FullName } }; return $null }
function Get-File($url, $dest) {
  # curl.exe (built into Windows 10+) shows progress and resumes; fall back to Invoke-WebRequest
  $part = "$dest.part"
  $curl = Get-Command curl.exe -ErrorAction SilentlyContinue
  if ($curl) { & $curl.Source -L --fail --retry 3 -C - -o $part $url; if ($LASTEXITCODE -ne 0) { throw "download failed ($LASTEXITCODE): $url" } }
  else { Invoke-WebRequest $url -OutFile $part -UseBasicParsing }
  Move-Item $part $dest -Force
}

$imgTiers = @($cfg.imageTiers)
$tierFile = Join-Path $SdDir "tier.txt"
$imgTier = $null
if ($ImageModel) { $imgTier = $imgTiers | Where-Object { $_.id -eq $ImageModel } | Select-Object -First 1 }
if (-not $imgTier -and (Test-Path $tierFile)) { $saved = (Get-Content $tierFile -Raw).Trim(); $imgTier = $imgTiers | Where-Object { $_.id -eq $saved } | Select-Object -First 1 }
if (-not $imgTier) { foreach ($t in $imgTiers) { if ($t.auto -ne $false -and $hw.vramGB -ge $t.minVramGB -and $hw.ramGB -ge $t.minRamGB) { $imgTier = $t; break } } }
$sdExe = Find-SdExe
$missing = @($imgTier.files | Where-Object { -not (Test-Path (Join-Path $SdModels $_.name)) })
Write-Host "  Model: $($imgTier.id) - $($imgTier.why)"

if ((-not $sdExe -or $missing.Count) -and -not $SkipSetup -and -not (Test-Path (Join-Path $SdDir ".declined"))) {
  $useGpu = [bool]($gpus | Where-Object { $_.vendor -ne "Intel" })
  Write-Host "  Pictures for items and scenes can be generated on this PC (replaces emoji placeholders)."
  Write-Host ("  Downloads: stable-diffusion.cpp ({0} build) from github.com/leejet (~{1} MB) + model files from huggingface.co (~{2} GB)." -f ($(if ($useGpu) { "Vulkan GPU" } else { "CPU" })), ($(if ($useGpu) { 31 } else { 20 })), $imgTier.sizeGB)
  if (Ask-YesNo "  Set up image generation now?") {
    try {
      [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
      $oldPP = $ProgressPreference; $ProgressPreference = "SilentlyContinue"
      New-Item -ItemType Directory -Force -Path $SdBin, $SdModels | Out-Null
      if (-not $sdExe) {
        $pattern = if ($useGpu) { "-bin-win-vulkan-x64\.zip$" } else { "-bin-win-cpu-x64\.zip$" }
        $rels = Invoke-RestMethod "https://api.github.com/repos/leejet/stable-diffusion.cpp/releases?per_page=10" -Headers @{ "User-Agent" = "adrift-launcher" }
        $asset = $null; foreach ($r in $rels) { $asset = $r.assets | Where-Object { $_.name -match $pattern } | Select-Object -First 1; if ($asset) { break } }
        if (-not $asset) { throw "no Windows build of stable-diffusion.cpp found" }
        Write-Host "  Downloading $($asset.name) ($([math]::Round($asset.size/1MB)) MB)..."
        $zip = Join-Path $SdDir $asset.name
        Get-File $asset.browser_download_url $zip
        Expand-Archive $zip -DestinationPath $SdBin -Force
        Remove-Item $zip
        $sdExe = Find-SdExe
        if (-not $sdExe) { throw "sd-server.exe not found in $($asset.name)" }
      }
      foreach ($f in $missing) {
        Write-Host "  Downloading $($f.name)..."
        Get-File $f.url (Join-Path $SdModels $f.name)
      }
      Set-Content $tierFile $imgTier.id
      $ProgressPreference = $oldPP
      Write-Host "  Image generation installed." -ForegroundColor Green
    } catch {
      Write-Host "  Image generation setup failed: $($_.Exception.Message)" -ForegroundColor Red
      Write-Host "  (Run start.bat again to resume - finished files are kept.)"
    }
  } else {
    New-Item -ItemType Directory -Force -Path $SdDir | Out-Null
    New-Item -ItemType File -Force -Path (Join-Path $SdDir ".declined") | Out-Null
    Write-Host "  Skipped (won't ask again; delete launcher\imagegen\.declined to be asked again). Emoji will be used."
  }
}

$sdOk = Test-Sd
$missing = @($imgTier.files | Where-Object { -not (Test-Path (Join-Path $SdModels $_.name)) })
if (-not $sdOk -and $sdExe -and -not $missing.Count) {
  $sdArgs = $imgTier.args.Replace("{dir}", $SdModels)
  $argsFile = Join-Path $SdDir "args.txt"   # optional manual override
  if (Test-Path $argsFile) { $sdArgs = (Get-Content $argsFile -Raw).Trim() }
  if ($sdArgs -notmatch "offload-to-cpu") { $sdArgs += " --offload-to-cpu" } # weights wait in RAM, so the AI keeps the graphics card when no picture is being made
  $sdLog = Join-Path $SdDir "server.log"
  Write-Host "  Starting image server (first start loads the model, can take a minute)..."
  $script:sdProc = Start-Process -PassThru -FilePath $sdExe -ArgumentList "--listen-ip 127.0.0.1 --listen-port $SdPort --cors-origins http://localhost:$Port $sdArgs" -WindowStyle Hidden -WorkingDirectory (Split-Path $sdExe) -RedirectStandardOutput $sdLog -RedirectStandardError "$sdLog.err"
  for ($i = 0; $i -lt 240 -and -not (Test-Sd); $i++) { Start-Sleep -Milliseconds 500 }
  $sdOk = Test-Sd
}
if ($sdOk) { Write-Host "  Image generation ready ($($imgTier.id), port $SdPort)." -ForegroundColor Green }
elseif ($sdExe -and -not $missing.Count) { Write-Host "  The image server did not start - see launcher\imagegen\server.log.err. Emoji will be used." -ForegroundColor Yellow }
else { Write-Host "  Not set up - games use emoji and drawn placeholders." }
# ---------------------------------------------------------------- local sound generation (sa3.cpp: Stable Audio 3 Small)
# Sound effects and music made from a description. Optional: nothing is installed until you pick a sound model in a
# game (that click is the go-ahead to download it). The server loads a model only while it is making sounds.
Write-Step "Sound generation"
$AudDir = Join-Path $PSScriptRoot "audiogen"; $AudModels = Join-Path $AudDir "models"; $AudPort = 8768
$audModelsCfg = @($cfg.soundModels)
function Find-AudExe { $e = Join-Path $AudDir "bin\sa3-server.exe"; if (Test-Path $e) { return $e }; return $null }
function Test-Aud { try { Invoke-WebRequest "http://127.0.0.1:$AudPort/health" -UseBasicParsing -TimeoutSec 2 | Out-Null; return $true } catch { return $false } }
function Test-AudModel($id) { (Test-Path (Join-Path $AudModels "t5gemma-b-b-ul2-v1.0-vocab.gguf")) -and [bool](Get-ChildItem $AudModels -Filter "stable-audio-3-$id-dit-*.gguf" -ErrorAction SilentlyContinue) }
function Start-Aud {
  $exe = Find-AudExe; if (-not $exe -or (Test-Aud)) { return }
  $first = ($audModelsCfg | Where-Object { Test-AudModel $_.id } | Select-Object -First 1); $m = if ($first) { $first.id } else { "small-sfx" }
  New-Item -ItemType Directory -Force -Path $AudModels | Out-Null
  $log = Join-Path $AudDir "server.log"
  $script:audProc = Start-Process -PassThru -FilePath $exe -ArgumentList "--host 127.0.0.1 --port $AudPort --models-dir `"$AudModels`" --model $m" -WindowStyle Hidden -WorkingDirectory (Split-Path $exe) -RedirectStandardOutput $log -RedirectStandardError "$log.err"
  for ($i = 0; $i -lt 20 -and -not (Test-Aud); $i++) { Start-Sleep -Milliseconds 250 }
}
$script:audJobs = @{}; $script:audWant = @{}; $script:audInstall = $null
if ((Find-AudExe) -and @($audModelsCfg | Where-Object { Test-AudModel $_.id }).Count) { Start-Aud }
if (Test-Aud) { Write-Host "  Sound generation ready (port $AudPort): $((@($audModelsCfg | Where-Object { Test-AudModel $_.id }) | ForEach-Object { $_.id }) -join ', ')." -ForegroundColor Green }
else { Write-Host "  Not set up - games use their built-in sounds. Pick a sound model in AI RPG's settings to add it." }

function Image-Info($t) { [ordered]@{ tier = $t.id; steps = $t.steps; cfg = $t.cfg; iconSize = $t.iconSize; sceneW = $t.sceneW; sceneH = $t.sceneH; sampler = "$($t.sampler)"; promptSuffix = "$($t.promptSuffix)"; native = $t.native } }
$imageInfo = Image-Info $imgTier

$status = [ordered]@{ hardware = $hw; model = $choice.model; modelWhy = $choice.why; installedModels = $installed; whisper = $whisperOk; imagegen = $sdOk; image = $imageInfo; kev = $kevOk }

# ---------------------------------------------------------------- web server
$mime = @{ ".html"="text/html; charset=utf-8"; ".js"="text/javascript; charset=utf-8"; ".css"="text/css; charset=utf-8";
           ".json"="application/json; charset=utf-8"; ".png"="image/png"; ".mp3"="audio/mpeg"; ".ogg"="audio/ogg"; ".wav"="audio/wav"; ".webp"="image/webp"; ".svg"="image/svg+xml"; ".ico"="image/x-icon" }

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

$script:pullJobs = @{}; $script:dlJobs = @{}
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
try { $listener.Start() }
catch {
  # usually an older launcher window is still open on this port: close it and take over
  $old = @(Get-CimInstance Win32_Process -Filter "Name='powershell.exe' OR Name='pwsh.exe'" | Where-Object {
    $_.ProcessId -ne $PID -and $_.CommandLine -match 'launcher\.ps1' -and
    ((($_.CommandLine -match '-Port\s+(\d+)') -and [int]$Matches[1] -eq $Port) -or ($_.CommandLine -notmatch '-Port' -and $Port -eq 8765)) })
  if (-not $old.Count) { Write-Host "  Port $Port is in use by another program. Close it, or run: launcher.ps1 -Port 8766" -ForegroundColor Red; throw }
  Write-Host "  An older launcher is still running on port $Port - closing it..."
  foreach ($p in $old) { Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue }
  $listener = New-Object System.Net.HttpListener
  $listener.Prefixes.Add("http://localhost:$Port/")
  for ($i = 0; $i -lt 20; $i++) { try { $listener.Start(); break } catch { Start-Sleep -Milliseconds 500; $listener = New-Object System.Net.HttpListener; $listener.Prefixes.Add("http://localhost:$Port/") } }
  if (-not $listener.IsListening) { $listener.Start() }
}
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
      $status.kev = (Test-Path (Join-Path $KevDir ".enabled")) -and (Test-Kev)
      if ($status.ollamaRunning) { $status.installedModels = @((Invoke-RestMethod "$OllamaUrl/api/tags").models | ForEach-Object { $_.name }) }
      Send-Text $ctx ($status | ConvertTo-Json -Depth 6)
    }
    elseif ($path -eq "/api/save" -and $ctx.Request.HttpMethod -eq "POST") {
      [System.IO.File]::WriteAllBytes((Join-Path $SaveDir "save.json"), (Read-Body $ctx))
      Send-Text $ctx '{"ok":true}'
    }
    elseif ($path -eq "/api/backup" -and $ctx.Request.HttpMethod -eq "POST") {
      # a dated copy of the save in saves\backups (the game also offers a Save As window)
      $sc = ($ctx.Request.QueryString["scenario"] -replace "[^a-zA-Z0-9_-]", ""); if (-not $sc) { $sc = "game" }
      $dir = Join-Path $SaveDir "backups"; if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }
      $f = Join-Path $dir ("{0}-{1}.json" -f $sc, (Get-Date -Format "yyyy-MM-dd_HH-mm-ss"))
      [System.IO.File]::WriteAllBytes($f, (Read-Body $ctx))
      Send-Text $ctx (@{ ok = $true; path = $f } | ConvertTo-Json -Compress)
    }
    elseif ($path -eq "/api/reveal") {
      # open the save folder in Explorer (with the newest backup selected); only ever inside the saves folder
      $dir = Join-Path $SaveDir "backups"; if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }
      $newest = Get-ChildItem $dir -File -Filter *.json -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1
      if ($newest) { Start-Process explorer.exe -ArgumentList "/select,`"$($newest.FullName)`"" } else { Start-Process explorer.exe -ArgumentList "`"$dir`"" }
      Send-Text $ctx (@{ ok = $true; path = $dir } | ConvertTo-Json -Compress)
    }
    elseif ($path -eq "/api/music") {
      # lists your own music files in game/music/<scenario>/ (mp3, ogg, wav)
      $sc = ($ctx.Request.QueryString["scenario"] -replace "[^a-zA-Z0-9_-]", "")
      $dir = Join-Path $GameDir "music\$sc"
      $files = @(); if ($sc -and (Test-Path $dir)) { $files = @(Get-ChildItem $dir -File | Where-Object { $_.Extension -match "^\.(mp3|ogg|wav)$" } | ForEach-Object { $_.Name }) }
      Send-Text $ctx (@{ files = $files } | ConvertTo-Json -Compress)
    }
    elseif ($path -eq "/api/rpgsaves") {
      # AI RPG saved games: saves\airpg\<id>.json is the game (pictures included), <id>.card its line in the list
      $dir = Join-Path $SaveDir "airpg"; if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }
      $q = $ctx.Request.QueryString; $id = "$($q['id'])" -replace "[^a-zA-Z0-9_-]", ""; $from = $ctx.Request.Headers["Origin"]
      $post = $ctx.Request.HttpMethod -eq "POST"; $file = Join-Path $dir "$id.json"; $card = Join-Path $dir "$id.card"
      if ($post -and $from -and $from -ne "http://localhost:$Port") { Send-Text $ctx '{"error":"not from this game"}' "application/json" 403 }
      elseif (-not $id -and -not $post) {
        $cards = @(Get-ChildItem $dir -Filter "*.card" -File | Where-Object { Test-Path (Join-Path $dir "$($_.BaseName).json") } | ForEach-Object { [System.IO.File]::ReadAllText($_.FullName) })
        Send-Text $ctx ("[" + ($cards -join ",") + "]")
      }
      elseif (-not $id) { Send-Text $ctx '{"error":"no id"}' "application/json" 400 }
      elseif ($post -and $q["delete"]) { foreach ($f in $file, $card) { if (Test-Path $f) { Remove-Item $f -Force -Confirm:$false } }; Send-Text $ctx '{"ok":true}' }
      elseif ($post) {
        # written beside it first, then swapped in: a power cut can't leave half a save
        $to = if ($q["card"]) { $card } else { $file }; $tmp = "$to.new"
        [byte[]]$data = Read-Body $ctx; $fs = [System.IO.File]::Create($tmp); $fs.Write($data, 0, $data.Length); $fs.Flush($true); $fs.Close()
        Move-Item $tmp $to -Force; Send-Text $ctx '{"ok":true}'
      }
      elseif (Test-Path $file) { Send-Bytes $ctx ([System.IO.File]::ReadAllBytes($file)) "application/json; charset=utf-8" }
      else { Send-Text $ctx '{"error":"no such save"}' "application/json" 404 }
    }
    elseif ($path -eq "/api/load") {
      $f = Join-Path $SaveDir "save.json"
      if (Test-Path $f) { Send-Bytes $ctx ([System.IO.File]::ReadAllBytes($f)) "application/json; charset=utf-8" }
      else { Send-Text $ctx '{"error":"no save"}' "application/json" 404 }
    }
    elseif ($path -eq "/api/log" -and $ctx.Request.HttpMethod -eq "POST") {
      # the game reports what it is doing with the models (switching, loading) so it shows in this window too
      $msg = [System.Text.Encoding]::UTF8.GetString((Read-Body $ctx)) -replace "[\r\n]+", " "
      if ($msg.Length -gt 300) { $msg = $msg.Substring(0, 300) }
      Write-Host "  [game] $msg" -ForegroundColor Cyan
      Send-Text $ctx '{"ok":true}'
    }
    elseif ($path -eq "/api/models") {
      # the model picker: chat models (Ollama) and image models (models.json), what is installed, downloading, active
      $inst = @(); $caps = @{}; try { foreach ($mm in (Invoke-RestMethod "$OllamaUrl/api/tags").models) { $inst += $mm.name; $caps[$mm.name] = @($mm.capabilities) } } catch {}
      if ($script:switching -and (Test-Sd)) { Write-Host "  [models] image model $($script:switching) is loaded and ready" -ForegroundColor Green; $script:switching = $null }
      $pulls = @{}
      foreach ($k in @($script:pullJobs.Keys)) {
        $j = $script:pullJobs[$k]; $pct = 0
        try { $txt = Get-Content $j.log -Raw -ErrorAction SilentlyContinue; $m = [regex]::Matches("$txt", "(\d{1,3})%"); if ($m.Count) { $pct = [int]$m[$m.Count - 1].Groups[1].Value } } catch {}
        $done = $inst -contains $k -or $inst -contains "$k`:latest"
        $err = if ($j.proc.HasExited -and -not $done) { "download stopped - is the name right?" } else { "" }
        if ($done -and -not $j.reported) { $j.reported = $true; Write-Host "  [models] chat model $k downloaded" -ForegroundColor Green }
        if ($pct -ne $j.lastPct -and -not $done) { $j.lastPct = $pct; Write-Host ("  [models] downloading {0}: {1}%" -f $k, $pct) }
        $pulls[$k] = @{ pct = $pct; done = $done; error = $err }
      }
      $imgs = @()
      foreach ($t in $imgTiers) {
        $have = @($t.files | Where-Object { Test-Path (Join-Path $SdModels $_.name) }).Count -eq @($t.files).Count
        $bytes = 0; foreach ($f in $t.files) { foreach ($p in @((Join-Path $SdModels $f.name), (Join-Path $SdModels "$($f.name).part"))) { if (Test-Path $p) { $bytes += (Get-Item $p).Length } } }
        $job = $script:dlJobs[$t.id]; $state = if ($have) { "installed" } elseif ($job -and -not $job.HasExited) { "downloading" } elseif ($job) { "failed" } else { "" }
        $imgs += [ordered]@{ id = $t.id; why = $t.why; sizeGB = $t.sizeGB; minVramGB = $t.minVramGB; state = $state; pct = [math]::Min(100, [math]::Round(100 * $bytes / ($t.sizeGB * 1GB))) }
      }
      # sound models: install the program first, then the server downloads the weights itself
      $audExe = Find-AudExe
      if ($audExe -and -not (Test-Aud) -and ($script:audWant.Count -or @($audModelsCfg | Where-Object { Test-AudModel $_.id }).Count)) { Start-Aud }
      if (Test-Aud) {
        foreach ($w in @($script:audWant.Keys)) {
          try { $r = Invoke-RestMethod "http://127.0.0.1:$AudPort/models/download" -Method Post -ContentType "application/json" -Body (@{ variant = $w; encoding = "f16" } | ConvertTo-Json) -TimeoutSec 10
            $script:audJobs[$w] = $r.id; $script:audWant.Remove($w); Write-Host "  [models] downloading sound model $w..." -ForegroundColor Cyan } catch {}
        }
      }
      $sounds = @()
      foreach ($t in $audModelsCfg) {
        $state = ""; $pct = 0
        if (Test-AudModel $t.id) { $state = "installed"; $pct = 100 }
        elseif ($script:audJobs[$t.id]) {
          try { $j = Invoke-RestMethod "http://127.0.0.1:$AudPort/models/download/$($script:audJobs[$t.id])" -TimeoutSec 5
            $state = if ($j.status -eq "failed") { "failed" } else { "downloading" }; if ($j.total) { $pct = [math]::Round(100 * $j.done / $j.total) }
            if ($j.status -eq "completed") { $state = "installed"; $pct = 100; Write-Host "  [models] sound model $($t.id) downloaded" -ForegroundColor Green; $script:audJobs.Remove($t.id) } } catch { $state = "downloading" }
        }
        elseif ($script:audWant.ContainsKey($t.id)) { $state = if ($script:audInstall -and $script:audInstall.HasExited -and -not $audExe) { "failed" } else { "downloading" } }
        $sounds += [ordered]@{ id = $t.id; kind = $t.kind; why = $t.why; sizeGB = $t.sizeGB; state = $state; pct = $pct }
      }
      $recImg = if ($hw.vramGB -ge 12) { "zimage" } elseif ($hw.vramGB -ge 4) { "dreamshaper-lcm" } else { "sdxs" }
      Send-Text $ctx ([ordered]@{ hardware = $hw; llm = [ordered]@{ recommended = $choice.model; installed = $inst; caps = $caps; catalog = $cfg.llmCatalog; visionCatalog = $cfg.visionCatalog; pulls = $pulls };
        image = [ordered]@{ recommended = $recImg; active = $imgTier.id; ready = (Test-Sd); serverInstalled = [bool]$sdExe; info = $imageInfo; tiers = $imgs };
        sound = [ordered]@{ ready = (Test-Aud); serverInstalled = [bool]$audExe; models = $sounds } } | ConvertTo-Json -Depth 6)
    }
    elseif ($path -eq "/api/models/get" -and $ctx.Request.HttpMethod -eq "POST") {
      # you clicked a model that isn't downloaded: fetch it in the background (the picker shows progress)
      $kind = $ctx.Request.QueryString["kind"]; $name = "$($ctx.Request.QueryString["name"])"
      if ($kind -eq "llm") {
        if ($name -notmatch '^[a-zA-Z0-9._:/-]{1,80}$' -or -not $ollamaExe) { throw "can't download '$name' (is Ollama installed?)" }
        if (-not $script:pullJobs.ContainsKey($name) -or $script:pullJobs[$name].proc.HasExited) {
          $log = Join-Path $PSScriptRoot ("pull-" + ($name -replace '[^a-zA-Z0-9]', '_') + ".log")
          $p = Start-Process -PassThru -FilePath $ollamaExe -ArgumentList "pull $name" -WindowStyle Hidden -RedirectStandardError $log -RedirectStandardOutput "$log.out"
          $script:pullJobs[$name] = @{ proc = $p; log = $log }
          Write-Host "  [models] downloading chat model $name (ollama pull)..." -ForegroundColor Cyan
        }
      } elseif ($kind -eq "sound") {
        $t = $audModelsCfg | Where-Object { $_.id -eq $name } | Select-Object -First 1; if (-not $t) { throw "no sound model '$name'" }
        if (-not (Test-AudModel $name) -and -not $script:audJobs[$name]) { $script:audWant[$name] = $true }
        if (-not (Find-AudExe) -and (-not $script:audInstall -or $script:audInstall.HasExited)) {
          $cpu = if (-not ($gpus | Where-Object { $_.vendor -ne "Intel" })) { " -CpuOnly" } else { "" }
          Write-Host "  [models] installing the sound AI program (sa3.cpp from github.com/betweentwomidnights)..." -ForegroundColor Cyan
          $script:audInstall = Start-Process -PassThru -FilePath "powershell.exe" -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$(Join-Path $PSScriptRoot 'dl-sound.ps1')`"$cpu" -WindowStyle Hidden
        }
      } else {
        $t = $imgTiers | Where-Object { $_.id -eq $name } | Select-Object -First 1; if (-not $t) { throw "no image model '$name'" }
        if (-not $script:dlJobs[$name] -or $script:dlJobs[$name].HasExited) {
          Write-Host "  [models] downloading image model $name (~$($t.sizeGB) GB)..." -ForegroundColor Cyan
          $script:dlJobs[$name] = Start-Process -PassThru -FilePath "powershell.exe" -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$(Join-Path $PSScriptRoot 'dl-files.ps1')`" -Id $name" -WindowStyle Hidden
        }
      }
      Send-Text $ctx '{"ok":true}'
    }
    elseif ($path -eq "/api/models/use" -and $ctx.Request.HttpMethod -eq "POST") {
      # switch the image server to another (downloaded) model; it takes a little while to load
      $name = "$($ctx.Request.QueryString["name"])"
      $t = $imgTiers | Where-Object { $_.id -eq $name } | Select-Object -First 1; if (-not $t) { throw "no image model '$name'" }
      if (@($t.files | Where-Object { -not (Test-Path (Join-Path $SdModels $_.name)) }).Count) { throw "'$name' is not downloaded yet" }
      if (-not $sdExe) { throw "image generation is not set up - run start.bat and accept it" }
      if ($t.id -ne $imgTier.id -or -not (Test-Sd)) {
        # stop the image server on our port (only the game's own sd-server), then start it with the new model
        $owners = @(Get-NetTCPConnection -LocalPort $SdPort -State Listen -ErrorAction SilentlyContinue | ForEach-Object { $_.OwningProcess })
        foreach ($o in $owners) { $pr = Get-Process -Id $o -ErrorAction SilentlyContinue; if ($pr -and $pr.ProcessName -eq "sd-server") { Stop-Process -Id $o -Force } }
        $sdArgs = $t.args.Replace("{dir}", $SdModels); if ($sdArgs -notmatch "offload-to-cpu") { $sdArgs += " --offload-to-cpu" }
        $sdLog = Join-Path $SdDir "server.log"
        Start-Sleep -Milliseconds 500
        $script:sdProc = Start-Process -PassThru -FilePath $sdExe -ArgumentList "--listen-ip 127.0.0.1 --listen-port $SdPort --cors-origins http://localhost:$Port $sdArgs" -WindowStyle Hidden -WorkingDirectory (Split-Path $sdExe) -RedirectStandardOutput $sdLog -RedirectStandardError "$sdLog.err"
        $imgTier = $t; Set-Content $tierFile $t.id; $imageInfo = Image-Info $t; $status.image = $imageInfo
        $script:switching = $t.id; Write-Host "  [models] switching the image model to $($t.id) - loading..." -ForegroundColor Cyan
      }
      Send-Text $ctx '{"ok":true}'
    }
    elseif ($path.StartsWith("/ollama/") -or $path.StartsWith("/whisper/") -or $path.StartsWith("/sd/") -or $path.StartsWith("/kev/") -or $path.StartsWith("/sound/")) {
      $target = if ($path.StartsWith("/sound/")) { "http://127.0.0.1:$AudPort" + $path.Substring(6) + $ctx.Request.Url.Query } elseif ($path.StartsWith("/kev/")) { "http://127.0.0.1:$KevPort" + $path.Substring(4) } elseif ($path.StartsWith("/ollama/")) { $OllamaUrl + $path.Substring(7) } elseif ($path.StartsWith("/sd/")) { "http://127.0.0.1:$SdPort" + $path.Substring(3) } else { "http://127.0.0.1:$WhisperPort" + $path.Substring(8) }
      $req = [System.Net.HttpWebRequest]::Create($target)
      $req.Method = $ctx.Request.HttpMethod
      $req.Timeout = 600000; $req.ReadWriteTimeout = 600000
      if ($req.Method -eq "POST") {
        $body = Read-Body $ctx; if ($null -eq $body) { $body = [byte[]]@() }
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
