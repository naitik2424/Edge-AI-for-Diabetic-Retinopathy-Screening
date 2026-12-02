# One-click PowerShell Startup Script for DR Screen
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "   Starting Edge AI Diabetic Retinopathy Screening System             " -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan

Set-Location -Path "D:\Major project"

Write-Host "`n[1/2] Launching FastAPI Backend on http://127.0.0.1:8000 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location 'D:\Major project'; python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload"

Start-Sleep -Seconds 2

Write-Host "[2/2] Launching React Frontend on http://127.0.0.1:5173 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location 'D:\Major project\frontend'; npm run dev"

Start-Sleep -Seconds 2

Write-Host "`nOpening web application in browser: http://127.0.0.1:5173" -ForegroundColor Yellow
Start-Process "http://127.0.0.1:5173"
Write-Host "`nSystem is running! Keep both PowerShell windows open while using the app." -ForegroundColor Cyan

