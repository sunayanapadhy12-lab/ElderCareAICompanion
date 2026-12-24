@echo off
color 0A
echo.
echo ========================================
echo   🏥 ElderCare AI - ADVANCED VERSION
echo ========================================
echo.
echo 🌟 ENHANCED FEATURES INCLUDED:
echo ✅ Glassmorphism UI Design
echo ✅ Multi-Language Voice AI (10 languages)
echo ✅ Camera-Based Fall Detection
echo ✅ Doctor Instructions Simplification
echo ✅ Voice Commands & Navigation
echo ✅ Advanced Emergency System
echo ✅ AI-Powered Health Monitoring
echo.
echo 🎯 ALWAYS VISIBLE PANELS:
echo • Language Selector (Top Right)
echo • Fall Detection Camera (Top Left)
echo • Voice Control Panel (Bottom Right)
echo.

REM Try to open with Chrome first
if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
    echo 🌐 Opening with Google Chrome...
    start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" "%~dp0eldercare-advanced.html"
    goto :success
)

REM Try Chrome in Program Files (x86)
if exist "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" (
    echo 🌐 Opening with Google Chrome...
    start "" "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" "%~dp0eldercare-advanced.html"
    goto :success
)

REM Try Microsoft Edge
if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" (
    echo 🌐 Opening with Microsoft Edge...
    start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" "%~dp0eldercare-advanced.html"
    goto :success
)

REM Fall back to default browser
echo 🌐 Opening with default browser...
start "" "%~dp0eldercare-advanced.html"

:success
echo.
echo ========================================
echo   🎯 ADVANCED TESTING GUIDE
echo ========================================
echo.
echo 📧 LOGIN CREDENTIALS:
echo    Email: demo@eldercare.com
echo    Password: demo123
echo.
echo 🗣️ VOICE FEATURES TO TEST:
echo • Change language in TOP-RIGHT corner
echo • Click microphone in BOTTOM-RIGHT corner
echo • Say "Emergency", "Help", "Go to chat"
echo • Say "Tell me a joke", "How are you?"
echo.
echo 📹 FALL DETECTION FEATURES:
echo • Allow camera permission when prompted
echo • Camera panel visible in TOP-LEFT corner
echo • Automatic fall monitoring with AI
echo • Emergency countdown with cancel option
echo.
echo 👨‍⚕️ DOCTOR INSTRUCTIONS:
echo • Click doctor icon in header
echo • See complex medical terms simplified
echo • Use voice button to hear instructions
echo • Multi-language support included
echo.
echo 🎨 UI ENHANCEMENTS:
echo • Glassmorphism transparent effects
echo • Smooth animations and transitions
echo • Large elderly-friendly text and buttons
echo • Professional healthcare branding
echo.
echo 🎤 VOICE COMMANDS TO TRY:
echo • "Emergency" or "Help" → Emergency response
echo • "Go to medications" → Navigate to meds
echo • "Open chat" → AI conversation
echo • "Tell me about my health" → Health info
echo • "What are my medications?" → Med info
echo.
echo ========================================
echo   🏥 ADVANCED ELDERCARE IS RUNNING!
echo ========================================
echo.
echo 💡 TIP: Look for the 3 floating panels:
echo    • Language selector (top-right)
echo    • Fall detection (top-left) 
echo    • Voice control (bottom-right)
echo.
echo These should be ALWAYS VISIBLE on screen!
echo.
pause