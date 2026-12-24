@echo off
echo 🏥 ElderCare AI Companion - Web Demo
echo ====================================
echo.

echo 🔍 Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed!
    echo.
    echo 📥 Please install Node.js to run the web demo:
    echo    1. Go to: https://nodejs.org/
    echo    2. Download and install LTS version
    echo    3. Restart your computer
    echo    4. Run this script again
    echo.
    pause
    exit /b 1
)

echo ✅ Node.js is available!
node --version
echo.

echo 🚀 Starting ElderCare Web Demo Server...
echo.
echo 📱 The demo will open in your browser automatically
echo 🌐 URL: http://localhost:8080
echo.
echo 👤 Demo Login Credentials:
echo    Email: demo@eldercare.com
echo    Password: demo123
echo.
echo 🛑 Press Ctrl+C to stop the server
echo.

REM Start the server
node run-web-demo.js

pause