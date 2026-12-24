@echo off
echo 📱 Starting ElderCare Mobile App...
echo.

echo Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERROR: Node.js is not installed or not in PATH!
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo Make sure to check "Add to PATH" during installation.
    echo Then restart your computer and try again.
    echo.
    echo See MOBILE_TROUBLESHOOTING.md for detailed help.
    pause
    exit /b 1
)

npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERROR: npm is not available!
    echo Please reinstall Node.js from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo ✅ Node.js and npm are working!
echo.

cd mobile
if not exist "package.json" (
    echo ❌ ERROR: mobile/package.json not found!
    echo Make sure you're running this from the project root directory.
    pause
    exit /b 1
)

echo Current directory: %CD%
echo.

echo Installing dependencies if needed...
if not exist "node_modules" (
    echo Installing mobile app dependencies...
    npm install
)

echo.
echo Installing Expo CLI globally...
npm install -g @expo/cli

echo.
echo 📱 Make sure you have 'Expo Go' app installed on your phone
echo 📷 Scan the QR code that appears to test on your device
echo 🛑 Press Ctrl+C to stop the development server
echo.
echo Starting Expo development server...
echo This may take a moment...
npx expo start

echo.
echo 🎉 Mobile app is starting!
echo 📱 Install "Expo Go" on your phone and scan the QR code!
echo.
pause