# Installs the sound AI program (sa3.cpp, MIT licence, github.com/betweentwomidnights/sa3.cpp) into launcher\audiogen\bin.
# Started in the background by the launcher when you pick a sound model in a game. The model files themselves are
# fetched by the sound server's own downloader afterwards. Each zip is checked against its published SHA-256.
param([switch]$CpuOnly)
$ErrorActionPreference = "Stop"
$dir = Join-Path $PSScriptRoot "audiogen"; $bin = Join-Path $dir "bin"
New-Item -ItemType Directory -Force -Path $bin | Out-Null
$tag = "v0.2.7"
$zips = [ordered]@{ "core" = "7a3836038cbc8715ce02800e48f1321741a19426b7d4dd424e771df74cd2575f"; "vulkan" = "ddce24d132e0c1093b260ce31d0dc59827aa7ec860d4471507beddb648e856fc" }
if ($CpuOnly) { $zips.Remove("vulkan") }
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$ProgressPreference = "SilentlyContinue"
foreach ($k in $zips.Keys) {
  $name = "sa3-$tag-windows-x64-$k.zip"; $zip = Join-Path $dir $name
  "downloading $name" | Out-File (Join-Path $dir "install.log") -Append
  & curl.exe -L --fail --retry 3 -o $zip "https://github.com/betweentwomidnights/sa3.cpp/releases/download/$tag/$name"
  if ($LASTEXITCODE -ne 0) { throw "download failed: $name" }
  $hash = (Get-FileHash $zip -Algorithm SHA256).Hash.ToLower()
  if ($hash -ne $zips[$k]) { Remove-Item $zip; throw "checksum mismatch for $name" }
  Expand-Archive $zip -DestinationPath $bin -Force
  Remove-Item $zip
}
"installed sa3 $tag" | Out-File (Join-Path $dir "install.log") -Append
