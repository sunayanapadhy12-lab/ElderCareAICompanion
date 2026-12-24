@echo off
echo.
echo ========================================
echo   🏥 ElderCare AI Enhanced Version
echo ========================================
echo.
echo Starting Enhanced ElderCare Application...
echo.
echo Features included:
echo ✅ Glassmorphism UI Design
echo ✅ Multi-Language Voice AI (10 languages)
echo ✅ Camera-Based Fall Detection
echo ✅ Doctor Instructions Simplification
echo ✅ Voice Commands & Navigation
echo.

REM Try to open with Chrome first
if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
    echo Opening with Google Chrome...
    start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" "%~dp0eldercare-enhanced.html"
    goto :success
)

REM Try Chrome in Program Files (x86)
if exist "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" (
    echo Opening with Google Chrome...
    start "" "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" "%~dp0eldercare-enhanced.html"
    goto :success
)

REM Try Microsoft Edge
if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" (
    echo Opening with Microsoft Edge...
    start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" "%~dp0eldercare-enhanced.html"
    goto :success
)

REM Fall back to default browser
echo Opening with default browser...
start "" "%~dp0eldercare-enhanced.html"

:success
echo.
echo ========================================
echo   🎯 TESTING INSTRUCTIONS
echo ========================================
echo.
echo 1. 📧 Login: demo@eldercare.com
echo 2. 🔒 Password: demo123
echo.
echo 🎤 VOICE FEATURES TO TEST:
echo • Say "Emergency" or "Help" for emergency
echo • Say "Go to medications" to navigate
echo • Say "Hello" to chat with AI
echo • Change language in top-right corner
echo.
echo 📹 FALL DETECTION:
echo • Allow camera permission when prompted
echo • Camera will monitor for falls automatically
echo • Test emergency button for full experience
echo.
echo 👨‍⚕️ DOCTOR INSTRUCTIONS:
echo • Click doctor icon in header
echo • See complex medical terms simplified
echo • Use voice button to hear instructions
echo.
echo ========================================
echo   🏥 Enhanced ElderCare is Running!
echo ========================================
echo.
pause