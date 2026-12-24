@echo off
echo 🔍 Checking Node.js Installation...
echo.

echo Testing Node.js...
node --version
if errorlevel 1 (
    echo ❌ Node.js is NOT installed or not in PATH
    goto :nodejs_missing
) else (
    echo ✅ Node.js is installed
)

echo.
echo Testing npm...
npm --version
if errorlevel 1 (
    echo ❌ npm is NOT available
    goto :nodejs_missing
) else (
    echo ✅ npm is available
)

echo.
echo Testing npx...
npx --version
if errorlevel 1 (
    echo ❌ npx is NOT available
    goto :nodejs_missing
) else (
    echo ✅ npx is available
)

echo.
echo 🎉 All Node.js tools are working correctly!
echo You can now run: start-mobile-simple.bat
echo.
goto :end

:nodejs_missing
echo.
echo 🚨 Node.js Installation Required!
echo.
echo Please follow these steps:
echo 1. Go to: https://nodejs.org/
echo 2. Download the LTS version (recommended)
echo 3. Run the installer
echo 4. Make sure to check "Add to PATH" option
echo 5. Restart your computer
echo 6. Run this script again to verify
echo.
echo For detailed help, see: MOBILE_TROUBLESHOOTING.md
echo.

:end
pause