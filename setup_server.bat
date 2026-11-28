@echo off
echo ==========================================
echo SkyHigh Airlines - Backend Setup
echo ==========================================
echo.

echo Installing Backend Dependencies...
call npm install
if %errorlevel% neq 0 (
    echo Error installing backend dependencies!
    pause
    exit /b %errorlevel%
)

echo.
echo Backend Setup Complete!
echo To run the backend: run_server.bat
pause
