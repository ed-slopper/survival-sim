# Downloads the files of one image model from models.json (started in the background by the launcher when you
# click a model in the picker). Resumes partial downloads; finished files are kept.
param([Parameter(Mandatory)][string]$Id)
$ErrorActionPreference = "Stop"
$cfg = Get-Content (Join-Path $PSScriptRoot "models.json") -Raw | ConvertFrom-Json
$tier = $cfg.imageTiers | Where-Object { $_.id -eq $Id } | Select-Object -First 1
if (-not $tier) { throw "no image model '$Id' in models.json" }
$dir = Join-Path $PSScriptRoot "imagegen\models"
$log = Join-Path $PSScriptRoot "imagegen\download-$Id.log"
"started $(Get-Date)" | Set-Content $log
try {
  foreach ($f in $tier.files) {
    $dest = Join-Path $dir $f.name
    if (Test-Path $dest) { continue }
    New-Item -ItemType Directory -Force -Path (Split-Path $dest) | Out-Null
    "downloading $($f.name)" | Add-Content $log
    & curl.exe -L --fail --retry 3 -s -C - -o "$dest.part" $f.url
    if ($LASTEXITCODE -ne 0) { throw "download failed ($LASTEXITCODE): $($f.url)" }
    Move-Item "$dest.part" $dest -Force
  }
  "done" | Add-Content $log
} catch { "error: $($_.Exception.Message)" | Add-Content $log; exit 1 }
