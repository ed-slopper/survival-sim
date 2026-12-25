# One Plant: opens the game in your browser from this folder. Close this window to stop.
param([string]$Page = 'one-plant')
$root = [IO.Path]::GetFullPath($PSScriptRoot)
$types = @{'.html'='text/html; charset=utf-8';'.js'='text/javascript; charset=utf-8';'.css'='text/css; charset=utf-8';'.json'='application/json';'.png'='image/png';'.jpg'='image/jpeg';'.webp'='image/webp';'.svg'='image/svg+xml';'.mp3'='audio/mpeg';'.ogg'='audio/ogg';'.wav'='audio/wav';'.woff2'='font/woff2'}
$l = $null
# the browser keeps the open game under the exact address, so the one used last time comes first
$pf = [IO.Path]::Combine($root, 'my-saves', 'port.txt'); $ports = @(8123..8133); try { $q = [int][IO.File]::ReadAllText($pf); if ($ports -contains $q) { $ports = @($q) + $ports } } catch { }
# already running from this folder? Then open the page there: a second one would get another address, and the garden is kept by address
if ($q) { try { $w = [Net.HttpWebRequest]::Create("http://localhost:$q/saves/list"); $w.Timeout = 2500; $w.Proxy = $null; $w.Headers.Add('X-One-Plant', '1'); $a = $w.GetResponse(); $ok = [int]$a.StatusCode -eq 200; $a.Close(); if ($ok) { $u = "http://localhost:$q/$Page/index.html"; Write-Host "Already running, opening $u"; if (-not $env:ONEPLANT_NOBROWSER) { Start-Process $u }; exit 0 } } catch { } }
foreach ($port in $ports) { try { $l = New-Object Net.HttpListener; $l.Prefixes.Add("http://localhost:$port/"); $l.Start(); break } catch { $l = $null } }
if (-not $l) { Write-Host 'Could not start. Close other One Plant windows and try again.'; Read-Host 'Press Enter'; exit 1 }
try { [void][IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($pf)); [IO.File]::WriteAllText($pf, "$port") } catch { }
$url = "http://localhost:$port/$Page/index.html"
Write-Host "One Plant is running at $url"; Write-Host 'Leave this window open while you play.'
if (-not $env:ONEPLANT_NOBROWSER) { Start-Process $url }
# ---- saved games: my-saves\<playthrough>\*.json with a picture of each. Only the game itself may ask: other web pages cannot send the X-One-Plant header here
$saves = [IO.Path]::Combine($root, 'my-saves')
function Send-Text($r, $text, $type) { $b = [Text.Encoding]::UTF8.GetBytes($text); $r.ContentType = $type; $r.Headers['Cache-Control'] = 'no-store'; $r.ContentLength64 = $b.Length; $r.OutputStream.Write($b, 0, $b.Length) }
# the number goes up with every kept version of the game, a + means there are changes on top of it that were not kept yet
function Get-GameVersion {
  try {
    $n = & git -C $root rev-list --count HEAD -- one-plant 2>$null; if ($LASTEXITCODE -ne 0 -or -not $n) { throw 'none' }
    $d = & git -C $root log -1 --format=%cs -- one-plant 2>$null; $m = & git --no-optional-locks -C $root status --porcelain -- one-plant 2>$null
    if ($m) { return @{ version = "$n+"; date = (Get-Date).ToString('yyyy-MM-dd') } }
    return @{ version = "$n"; date = "$d" }
  } catch { return @{ version = ''; date = '' } }
}
function Get-SaveList {
  $v = Get-GameVersion; $runs = @(); $t0 = [DateTime]::new(1970, 1, 1, 0, 0, 0, [DateTimeKind]::Utc)
  if ([IO.Directory]::Exists($saves)) {
    foreach ($d in [IO.DirectoryInfo]::new($saves).GetDirectories()) {
      $files = @(foreach ($f in $d.GetFiles()) { if ($f.Extension -eq '.json' -or $f.Extension -eq '.jpg') { @{ n = $f.Name; t = [long]($f.LastWriteTimeUtc - $t0).TotalMilliseconds } } })
      $i = $null; try { $i = ConvertFrom-Json ([IO.File]::ReadAllText([IO.Path]::Combine($d.FullName, 'info.json'))) } catch { }
      $runs += @{ id = $d.Name; info = $i; files = $files }
    }
  }
  return ConvertTo-Json -Depth 6 -Compress -InputObject @{ version = $v.version; date = $v.date; runs = @($runs) }
}
function Write-Save($c) {
  $q = @{}; foreach ($kv in $c.Request.Url.Query.TrimStart('?').Split('&')) { $a = $kv.Split('=', 2); if ($a.Length -eq 2) { $q[$a[0]] = [Uri]::UnescapeDataString($a[1]) } }
  $run = $q['run']; $file = $q['file']
  if (-not $run -or $run.Length -gt 100 -or $run -match '^[. ]|[. ]$' -or $run.IndexOfAny([IO.Path]::GetInvalidFileNameChars()) -ge 0) { return $false }
  if ($file -notmatch '\A[A-Za-z0-9][A-Za-z0-9 .+-]{0,80}\.(json|jpg)\z' -or $c.Request.ContentLength64 -gt 30MB) { return $false }
  $ms = New-Object IO.MemoryStream; $c.Request.InputStream.CopyTo($ms); if ($ms.Length -lt 2) { return $false }
  $dir = [IO.Path]::Combine($saves, $run); [void][IO.Directory]::CreateDirectory($dir); $to = [IO.Path]::Combine($dir, $file); $tmp = "$to.part"
  # written beside it first, so a save is never half there
  [IO.File]::WriteAllBytes($tmp, $ms.ToArray()); if ([IO.File]::Exists($to)) { [IO.File]::Replace($tmp, $to, [NullString]::Value) } else { [IO.File]::Move($tmp, $to) }
  return $true
}
while ($l.IsListening) {
  $c = $l.GetContext(); $r = $c.Response
  try {
    $p = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/'); if ($p -eq '' -or $p.EndsWith('/')) { $p += 'index.html' }
    if ($p -like 'saves/*') {
      if ($c.Request.Headers['X-One-Plant'] -ne '1') { $r.StatusCode = 403 }
      elseif ($p -eq 'saves/list') { Send-Text $r (Get-SaveList) 'application/json; charset=utf-8' }
      elseif ($p -eq 'saves/put' -and $c.Request.HttpMethod -eq 'POST') { if (Write-Save $c) { Send-Text $r 'ok' 'text/plain' } else { $r.StatusCode = 400 } }
      else { $r.StatusCode = 404 }
      continue
    }
    $f = [IO.Path]::GetFullPath([IO.Path]::Combine($root, $p))
    if ($f.StartsWith($root + [IO.Path]::DirectorySeparatorChar) -and [IO.File]::Exists($f)) {
      $b = [IO.File]::ReadAllBytes($f); $t = $types[[IO.Path]::GetExtension($f).ToLower()]; if (-not $t) { $t = 'application/octet-stream' }
      $r.ContentType = $t; $r.Headers['Cache-Control'] = 'no-cache'; $r.ContentLength64 = $b.Length; if ($c.Request.HttpMethod -ne 'HEAD') { $r.OutputStream.Write($b, 0, $b.Length) }
    } else { $r.StatusCode = 404 }
  } catch { try { $r.StatusCode = 500 } catch { } } finally { try { $r.Close() } catch { } }
}
