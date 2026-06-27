# BIS - Clean & Reinstall (PowerShell)
Write-Host ""
Write-Host " Cleaning node_modules..." -ForegroundColor Cyan

$folders = @("node_modules", "server\node_modules", "client\node_modules")
foreach ($f in $folders) {
    if (Test-Path $f) {
        Write-Host " Removing $f..." -ForegroundColor Yellow
        Remove-Item -Recurse -Force $f
        Write-Host " Done: $f" -ForegroundColor Green
    } else {
        Write-Host " Skipped (not found): $f" -ForegroundColor Gray
    }
}

Write-Host ""
Write-Host " Installing dependencies..." -ForegroundColor Cyan

npm install
Set-Location server; npm install; Set-Location ..
Set-Location client; npm install; Set-Location ..

Write-Host ""
Write-Host " All done! Run: npm run dev" -ForegroundColor Green
