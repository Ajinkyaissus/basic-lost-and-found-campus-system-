@echo off
title Smart Campus Lost and Found Server
cd /d "%~dp0"

echo ========================================================
echo   Starting Smart Campus Lost and Found Server...
echo   Serving at: http://localhost:5000
echo ========================================================
echo.

REM Automatically open default browser in background
start "" cmd /c "ping 127.0.0.1 -n 3 >nul & start http://localhost:5000"

python backend\server.py
pause
