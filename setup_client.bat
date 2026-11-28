@echo off
echo ==========================================
echo SkyHigh Airlines - Frontend Setup
echo ==========================================
echo.

cd client
echo Installing Frontend Dependencies...
call npm install
if %errorlevel% neq 0 (
    echo Error installing frontend dependencies!
    pause
    exit /b %errorlevel%
)
cd ..

echo.
echo Frontend Setup Complete!
echo To run the frontend: run_client.bat
pause
