# Pelayan tempatan untuk ujian: http://localhost:8123 (komputer ini sahaja)
$root = (Get-Location).Path
$types = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.svg' = 'image/svg+xml' }
$l = New-Object Net.HttpListener
$l.Prefixes.Add('http://localhost:8123/')
$l.Start()
Write-Host 'http://localhost:8123'
while ($l.IsListening) {
  $c = $l.GetContext()
  try {
    $rel = [uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/')
    if (-not $rel) { $rel = 'index.html' }
    $p = [IO.Path]::GetFullPath((Join-Path $root $rel))
    if ($p.StartsWith($root + '\') -and (Test-Path -LiteralPath $p -PathType Leaf)) {
      $b = [IO.File]::ReadAllBytes($p)
      $c.Response.ContentType = $types[[IO.Path]::GetExtension($p).ToLower()]
      $c.Response.Headers.Add('Cache-Control', 'no-store')
      $c.Response.OutputStream.Write($b, 0, $b.Length)
    } else { $c.Response.StatusCode = 404 }
  } catch { Write-Host $_ } finally { $c.Response.Close() }
}
