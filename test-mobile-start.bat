@echo off
echo Testing mobile app startup...
cd mobile
echo Current directory: %CD%
echo.
echo Checking Node.js installation...
node --version
npm --version
echo.
echo Starting Expo development server...
npx expo start
pause