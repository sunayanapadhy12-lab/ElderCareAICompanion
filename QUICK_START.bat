@echo off
echo 🚀 ElderCare AI Companion - Quick Start
echo.

echo 🔍 Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo ❌ Node.js is not installed!
    echo.
    echo 📥 Please install Node.js to run the application:
    echo    1. Go to: https://nodejs.org/
    echo    2. Download and install LTS version
    echo    3. Make sure to check "Add to PATH"
    echo    4. Restart your computer
    echo    5. Run this script again
    echo.
    echo 📋 See RUN_APPLICATION_NOW.md for detailed instructions
    echo.
    pause
    exit /b 1
)

echo ✅ Node.js is installed!
node --version
npm --version
echo.

echo 🔧 Starting Backend Server...
echo Opening new window for backend...
start "ElderCare Backend" cmd /k "cd backend && npm start"

echo.
echo ⏳ Waiting 5 seconds for backend to start...
timeout /t 5 /nobreak >nul

echo.
echo 📱 Starting Mobile App...
echo Opening new window for mobile app...
start "ElderCare Mobile" cmd /k "cd mobile && npx expo start"

echo.
echo 🎉 ElderCare AI Companion is starting!
echo.
echo 📋 What's happening:
echo    1. Backend server starting on http://localhost:3000
echo    2. Mobile app starting with Expo development server
echo    3. QR code will appear for phone testing
echo.
echo 📱 Next steps:
echo    1. Install "Expo Go" app on your phone
echo    2. Scan the QR code that appears
echo    3. Test your ElderCare AI Companion!
echo.
echo 🛑 To stop: Close the backend and mobile windows
echo.
pause