@echo off
title NutriTrack Launcher
cls
echo ==================================================
echo   🚀 Starting NutriTrack Frontend and Backend 🚀
echo ==================================================
echo.
echo [1] Run concurrently in this window (Single Log View)
echo [2] Run in separate windows (Separate Log Views - Recommended)
echo.
set /p choice="Choose startup option (1 or 2, default is 2): "

if "%choice%"=="1" (
    echo.
    echo Launching both Frontend and Backend concurrently...
    npm run dev
) else (
    echo.
    echo [1/2] Launching Backend Server on port 5000...
    start "NutriTrack Backend Server" cmd /k "npm run dev:backend"

    echo [2/2] Launching Frontend App on port 3000...
    start "NutriTrack Frontend App" cmd /k "npm run dev:frontend"

    echo.
    echo ==================================================
    echo   ✅ Both servers started in separate windows!
    echo   - Backend: http://localhost:5000
    echo   - Frontend: http://localhost:3000
    echo ==================================================
    pause
)
