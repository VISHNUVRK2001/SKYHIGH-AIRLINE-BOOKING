@echo off
echo ==========================================
echo SkyHigh Airlines - Project Setup Script
echo ==========================================
echo.

echo [1/2] Installing Backend Dependencies...
call npm install
if %errorlevel% neq 0 (
    echo Error installing backend dependencies!
    pause
    exit /b %errorlevel%
)
echo Backend dependencies installed.
echo.

echo [2/2] Installing Frontend Dependencies...
cd client
call npm install
if %errorlevel% neq 0 (
    echo Error installing frontend dependencies!
    pause
    exit /b %errorlevel%
)
cd ..
echo Frontend dependencies installed.
echo.

echo ==========================================
echo Setup Complete!
echo.
echo To run the application:
echo 1. Backend: npx nodemon server/server.js
echo 2. Frontend: cd client ^&^& npm run dev
echo ==========================================
pause
