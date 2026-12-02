@echo off
title DR Screen - Startup Launcher
echo ======================================================================
echo    Starting Edge AI Diabetic Retinopathy Screening System
echo ======================================================================
echo.

cd /d "D:\Major project"

echo [1/2] Launching FastAPI Backend on http://127.0.0.1:8000 ...
start "DR Screen - Backend (FastAPI)" cmd /k "cd /d "D:\Major project" && python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload"

timeout /t 2 /nobreak >nul

echo [2/2] Launching React Frontend on http://127.0.0.1:5173 ...
start "DR Screen - Frontend (React + Vite)" cmd /k "cd /d "D:\Major project\frontend" && npm run dev"

timeout /t 2 /nobreak >nul

echo.
echo Opening web application in your default browser...
start http://127.0.0.1:5173

echo.
echo ======================================================================
echo System is running! Keep the two opened command windows running.
echo To stop the application, simply close those two windows.
echo ======================================================================
echo.
pause

