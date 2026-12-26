# One Plant launcher (Windows PowerShell 5.1). Picks the smallest AI model that does the job well on this PC,
# asks before downloading, then serves the game on this computer only and opens the browser.
param([int]$Port = 8770, [string]$Model = "", [switch]$NoAI)
$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot
$Ollama = "http://127.0.0.1:11434"
function Ask($q) { $a = Read-Host "$q [Y/n]"; return ($a -eq "" -or $a -match "^(y|yes)$") }
function Test-Ollama { try { Invoke-RestMethod "$Ollama/api/tags" -TimeoutSec 3 | Out-Null; return $true } catch { return $false } }
function Find-Ollama {
  $c = Get-Command ollama -ErrorAction SilentlyContinue
  if ($c) { return $c.Source }
  $p = Join-Path $env:LOCALAPPDATA "Programs\Ollama\ollama.exe"
  if (Test-Path $p) { return $p }
  return $null
}
if (-not $NoAI) {
  $vram = 0
  if (Get-Command nvidia-smi -ErrorAction SilentlyContinue) {
    try { $vram = [math]::Round([double]((& nvidia-smi --query-gpu=memory.total --format=csv,noheader,nounits 2>$null | Select-Object -First 1).Trim()) / 1024, 1) } catch {}
  }
  if ($vram -eq 0) {
    try {
      $vram = (Get-ItemProperty "HKLM:\SYSTEM\ControlSet001\Control\Class\{4d36e968-e325-11ce-bfc1-08002be10318}\0*" -ErrorAction SilentlyContinue |
        Where-Object { $_.'HardwareInformation.qwMemorySize' -and $_.DriverDesc -notmatch 'Intel' } |
        ForEach-Object { [math]::Round([double]$_.'HardwareInformation.qwMemorySize' / 1GB, 1) } | Measure-Object -Maximum).Maximum
    } catch {}
  }
  if (-not $vram) { $vram = 0 }
  # smallest first. The game never waits for the model, so speed is not critical.
  $Asked = $Model
  if (-not $Model) { if ($vram -ge 6) { $Model = "qwen3.5:4b"; $size = "3.4 GB" } elseif ($vram -ge 3) { $Model = "qwen3.5:2b"; $size = "2.7 GB" } else { $Model = "qwen3.5:0.8b"; $size = "1 GB" } }
  $ram = 16; try { $ram = [math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1GB, 1) } catch {}
  if (-not $Asked -and $vram -lt 3 -and $ram -lt 7.5) { $NoAI = $true; Write-Host "This PC has $ram GB of memory. The game keeps it for itself and plays without the AI. To use it anyway, start with -Model $Model" }
  $env:OLLAMA_CONTEXT_LENGTH = "4096"; $env:OLLAMA_NUM_PARALLEL = "1"; $env:OLLAMA_MAX_LOADED_MODELS = "1"; $env:OLLAMA_KEEP_ALIVE = "3m"
  Write-Host "Graphics memory: $vram GB. AI model: $Model"
  $exe = if ($NoAI) { $null } else { Find-Ollama }
  if (-not $NoAI -and -not (Test-Ollama) -and -not $exe) {
    Write-Host "The game plays fine without an AI. With one, it invents what new plants do."
    if (Ask "Install Ollama, the free program that runs the AI on your own PC?") { winget install --id Ollama.Ollama -e; $exe = Find-Ollama }
  }
  if (-not (Test-Ollama) -and $exe) {
    Start-Process -FilePath $exe -ArgumentList "serve" -WindowStyle Hidden
    for ($i = 0; $i -lt 30 -and -not (Test-Ollama); $i++) { Start-Sleep -Milliseconds 500 }
  }
  if ((Test-Ollama) -and $exe) {
    $have = @((Invoke-RestMethod "$Ollama/api/tags").models | ForEach-Object { $_.name })
    if ($have -notcontains $Model) { if (Ask "Download $Model (about $size)?") { & $exe pull $Model } }
  }
}
$types = @{ ".html" = "text/html; charset=utf-8"; ".js" = "text/javascript; charset=utf-8"; ".css" = "text/css; charset=utf-8"; ".woff2" = "font/woff2"; ".png" = "image/png"; ".jpg" = "image/jpeg"; ".ogg" = "audio/ogg"; ".json" = "application/json" }
# already running? Just open it again. (The browser keeps your garden under this exact address.)
try { if ((Invoke-WebRequest "http://localhost:$Port/" -UseBasicParsing -TimeoutSec 2).Content -match "<title>(One|Last) Plant") { Write-Host "One Plant is already running."; try { Start-Process "http://localhost:$Port/" } catch {}; exit 0 } } catch {}
$srv = $null; $First = $Port
for ($k = 0; $k -lt 10; $k++) {
  try { $srv = New-Object System.Net.HttpListener; $srv.Prefixes.Add("http://localhost:$Port/"); $srv.Start(); break }
  catch { $srv = $null; $Port++ }   # port in use: try the next one
}
if (-not $srv) { Write-Host "Could not start. You can still open index.html directly."; exit 1 }
$url = "http://localhost:$Port/"
if ($Port -ne $First) { Write-Host "Another program is using address $First, so this is $Port. Gardens saved at $First will not show here." -ForegroundColor Yellow }
if ($NoAI) { $url += "?ai=off" } elseif ($Model) { $url += "?model=" + [uri]::EscapeDataString($Model) }
Write-Host "One Plant is running. Keep this window open while you play."
Write-Host "If the browser does not open, go to $url"
try { Start-Process $url } catch {}
$full = [IO.Path]::GetFullPath($Root + [IO.Path]::DirectorySeparatorChar)
while ($srv.IsListening) {
  $c = $srv.GetContext()
  try {
    $rel = [uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart("/")
    if ($rel -eq "") { $rel = "index.html" }
    $file = [IO.Path]::GetFullPath((Join-Path $Root $rel))
    $ext = [IO.Path]::GetExtension($file).ToLower()
    if ($file.StartsWith($full) -and $types.ContainsKey($ext) -and (Test-Path $file -PathType Leaf)) {
      $b = [IO.File]::ReadAllBytes($file)
      $c.Response.ContentType = $types[$ext]
      $c.Response.Headers.Add("Cache-Control", "no-cache")
      $c.Response.OutputStream.Write($b, 0, $b.Length)
    } else { $c.Response.StatusCode = 404 }
  } catch { try { $c.Response.StatusCode = 500 } catch {} }
  try { $c.Response.Close() } catch {}
}
