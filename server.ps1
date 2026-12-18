# Simple local web server - no Python/Node needed
$port = 5173
$root = $PSScriptRoot
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
try { $listener.Start() } catch { Write-Host "Port $port is busy. Close other servers and try again."; Read-Host "Press Enter"; exit }
Write-Host "Barangay Satan website running at http://localhost:$port  (close this window to stop)"
Start-Process "http://localhost:$port/"
$types = @{ ".html"="text/html; charset=utf-8"; ".css"="text/css"; ".js"="application/javascript"; ".png"="image/png"; ".jpg"="image/jpeg"; ".jpeg"="image/jpeg"; ".svg"="image/svg+xml"; ".ico"="image/x-icon"; ".json"="application/json"; ".webp"="image/webp" }
while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $ctx.Response.AddHeader("Access-Control-Allow-Origin", "*")
  $ctx.Response.AddHeader("Access-Control-Allow-Private-Network", "true")
  $ctx.Response.AddHeader("Access-Control-Allow-Headers", "*")
  if ($ctx.Request.HttpMethod -eq "OPTIONS") { $ctx.Response.StatusCode = 204; $ctx.Response.Close(); continue }
  if ($ctx.Request.Url.AbsolutePath -eq "/__files") {
    $list = Get-ChildItem -Path $root -Recurse -File | Where-Object { $_.Extension -ne ".zip" } | ForEach-Object { $_.FullName.Substring($root.Length + 1).Replace("\", "/") }
    $json = [Text.Encoding]::UTF8.GetBytes(($list | ConvertTo-Json))
    $ctx.Response.ContentType = "application/json"
    $ctx.Response.OutputStream.Write($json, 0, $json.Length); $ctx.Response.Close(); continue
  }
  $path = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
  if ($path -eq "") { $path = "index.html" }
  $file = Join-Path $root $path
  if ((Test-Path $file -PathType Leaf) -and ([IO.Path]::GetFullPath($file).StartsWith($root))) {
    $bytes = [IO.File]::ReadAllBytes($file)
    $ext = [IO.Path]::GetExtension($file).ToLower()
    $ctx.Response.ContentType = $(if ($types[$ext]) { $types[$ext] } else { "application/octet-stream" })
    $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
  } else { $ctx.Response.StatusCode = 404 }
  $ctx.Response.Close()
}
