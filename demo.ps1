param([ValidateSet("0.2.0","0.2.1")][string]$Version = "0.2.1")
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
$env:GUESTBOOK_TAG = $Version
docker compose up -d --no-build --wait --wait-timeout 90
if ($LASTEXITCODE) { throw "Check docker compose logs" }
$api = "http://localhost:8000"
$actual = (Invoke-RestMethod "$api/version").version
if ($actual -ne $Version) { throw "Unexpected version $actual" }
Write-Host "Guestbook $actual   $api/docs"
Invoke-RestMethod "$api/messages" | ForEach-Object { $_ } | Format-Table author,text
