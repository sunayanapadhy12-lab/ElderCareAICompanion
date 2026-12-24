@echo off
color 0A
echo.
echo ========================================
echo   🏥 ElderCare AI - Local Setup Guide
echo ========================================
echo.
echo Choose your version:
echo.
echo 1. 🌟 ENHANCED VERSION (Recommended)
echo    - Advanced UI with glassmorphism
echo    - Multi-language voice AI
echo    - Fall detection system
echo    - Doctor instructions simplification
echo    - No installation required
echo.
echo 2. 🏥 FULL-STACK APPLICATION
echo    - Complete backend + mobile app
echo    - Real database integration
echo    - Production-ready features
echo    - Requires Node.js installation
echo.
echo 3. ⚡ SIMPLE WEB DEMO
echo    - Basic healthcare features
echo    - Quick testing
echo    - No installation required
echo.
echo ========================================
echo.
set /p choice="Enter your choice (1, 2, or 3): "

if "%choice%"=="1" (
    echo.
    echo 🌟 Starting Enhanced Version...
    echo.
    call run-enhanced-eldercare.bat
) else if "%choice%"=="2" (
    echo.
    echo 🏥 Starting Full-Stack Application...
    echo.
    echo Checking Node.js installation...
    node --version >nul 2>&1
    if errorlevel 1 (
        echo.
        echo ❌ Node.js not found!
        echo.
        echo Please install Node.js first:
        echo 1. Go to: https://nodejs.org/
        echo 2. Download LTS version
        echo 3. Install and restart computer
        echo 4. Run this script again
        echo.
        pause
        exit /b
    )
    echo ✅ Node.js found!
    call QUICK_START.bat
) else if "%choice%"=="3" (
    echo.
    echo ⚡ Starting Simple Web Demo...
    echo.
    call open-eldercare-demo.bat
) else (
    echo.
    echo ❌ Invalid choice. Please run the script again.
    pause
    exit /b
)