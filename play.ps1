# One Plant: opens the game in your browser from this folder. Close this window to stop.
param([string]$Page = 'one-plant')
$root = [IO.Path]::GetFullPath($PSScriptRoot)
$types = @{'.html'='text/html; charset=utf-8';'.js'='text/javascript; charset=utf-8';'.css'='text/css; charset=utf-8';'.json'='application/json';'.png'='image/png';'.jpg'='image/jpeg';'.webp'='image/webp';'.svg'='image/svg+xml';'.mp3'='audio/mpeg';'.ogg'='audio/ogg';'.wav'='audio/wav';'.woff2'='font/woff2'}
$l = $null
foreach ($port in 8123..8133) { try { $l = New-Object Net.HttpListener; $l.Prefixes.Add("http://localhost:$port/"); $l.Start(); break } catch { $l = $null } }
if (-not $l) { Write-Host 'Could not start. Close other One Plant windows and try again.'; Read-Host 'Press Enter'; exit 1 }
$url = "http://localhost:$port/$Page/index.html"
Write-Host "One Plant is running at $url"; Write-Host 'Leave this window open while you play.'
if (-not $env:ONEPLANT_NOBROWSER) { Start-Process $url }
while ($l.IsListening) {
  $c = $l.GetContext(); $r = $c.Response
  try {
    $p = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/'); if ($p -eq '' -or $p.EndsWith('/')) { $p += 'index.html' }
    $f = [IO.Path]::GetFullPath([IO.Path]::Combine($root, $p))
    if ($f.StartsWith($root + [IO.Path]::DirectorySeparatorChar) -and [IO.File]::Exists($f)) {
      $b = [IO.File]::ReadAllBytes($f); $t = $types[[IO.Path]::GetExtension($f).ToLower()]; if (-not $t) { $t = 'application/octet-stream' }
      $r.ContentType = $t; $r.Headers['Cache-Control'] = 'no-cache'; $r.ContentLength64 = $b.Length; if ($c.Request.HttpMethod -ne 'HEAD') { $r.OutputStream.Write($b, 0, $b.Length) }
    } else { $r.StatusCode = 404 }
  } catch { } finally { try { $r.Close() } catch { } }
}
