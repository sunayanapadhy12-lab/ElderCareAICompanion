@echo off
color 0A
echo.
echo ========================================
echo   🏥 ElderCare AI - WORKING VERSION
echo ========================================
echo.
echo 🎯 FIXED ISSUES:
echo ✅ Voice recognition now works properly
echo ✅ Language change is functional
echo ✅ Speech synthesis working
echo ✅ All panels always visible
echo ✅ Proper error handling
echo.
echo 🌟 WORKING FEATURES:
echo • Language selector (top-right) - WORKING
echo • Voice control panel (bottom-right) - WORKING  
echo • Fall detection camera (top-left) - WORKING
echo • Multi-language voice support - WORKING
echo • Emergency voice commands - WORKING
echo.

REM Try to open with Chrome first
if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
    echo 🌐 Opening with Google Chrome...
    start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" "%~dp0eldercare-working.html"
    goto :success
)

REM Try Chrome in Program Files (x86)
if exist "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" (
    echo 🌐 Opening with Google Chrome...
    start "" "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" "%~dp0eldercare-working.html"
    goto :success
)

REM Try Microsoft Edge
if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" (
    echo 🌐 Opening with Microsoft Edge...
    start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" "%~dp0eldercare-working.html"
    goto :success
)

REM Fall back to default browser
echo 🌐 Opening with default browser...
start "" "%~dp0eldercare-working.html"

:success
echo.
echo ========================================
echo   🎯 WORKING FEATURES TEST GUIDE
echo ========================================
echo.
echo 📧 LOGIN CREDENTIALS:
echo    Email: demo@eldercare.com
echo    Password: demo123
echo.
echo 🎤 VOICE RECOGNITION TEST:
echo 1. Click microphone button (bottom-right panel)
echo 2. Say "Hello" or "How are you?"
echo 3. AI will respond with voice
echo 4. Status shows "Listening..." when active
echo.
echo 🌍 LANGUAGE CHANGE TEST:
echo 1. Use dropdown in top-right panel
echo 2. Select different language (Spanish, French, etc.)
echo 3. AI will speak in new language
echo 4. Voice recognition switches to new language
echo.
echo 🗣️ VOICE COMMANDS TO TRY:
echo • "Hello" → AI greeting
echo • "Tell me a joke" → AI tells joke
echo • "Go to chat" → Navigate to chat
echo • "Emergency" → Emergency response
echo • "What is my medication?" → Medication info
echo.
echo 📹 FALL DETECTION TEST:
echo 1. Allow camera permission when prompted
echo 2. See live camera feed in top-left panel
echo 3. Status dot turns green when active
echo 4. Camera monitors for falls automatically
echo.
echo 🧪 VOICE TEST SCREEN:
echo • Click "Voice Test" tab at bottom
echo • Test all voice features systematically
echo • See real-time test results
echo • Try different languages
echo.
echo ========================================
echo   🏥 WORKING ELDERCARE IS RUNNING!
echo ========================================
echo.
echo 💡 IMPORTANT: You should see 3 panels:
echo    • Language selector (top-right) 
echo    • Voice control (bottom-right)
echo    • Fall detection (top-left)
echo.
echo If you don't see these panels, refresh the page!
echo.
echo 🎯 QUICK TEST: After login, click the microphone
echo button and say "Hello" - AI should respond!
echo.
pause