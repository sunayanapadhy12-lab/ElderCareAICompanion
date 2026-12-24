@echo off
echo 🏥 Opening ElderCare AI Companion Demo...
echo.

REM Try to open with Chrome first
if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
    echo ✅ Opening with Google Chrome...
    start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" "%~dp0eldercare-web-app.html"
    goto :end
)

REM Try Chrome in Program Files (x86)
if exist "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" (
    echo ✅ Opening with Google Chrome...
    start "" "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" "%~dp0eldercare-web-app.html"
    goto :end
)

REM Try Microsoft Edge
if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" (
    echo ✅ Opening with Microsoft Edge...
    start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" "%~dp0eldercare-web-app.html"
    goto :end
)

REM Try default browser
echo ✅ Opening with default browser...
start "" "%~dp0eldercare-web-app.html"

:end
echo.
echo 🎉 ElderCare AI Companion Demo should now be open in your browser!
echo.
echo 👤 Demo Login Credentials:
echo    Email: demo@eldercare.com
echo    Password: demo123
echo.
echo 📋 Test these features:
echo    🤖 AI Chat - Talk to the AI companion
echo    💊 Medications - Manage medication reminders
echo    📊 Health - Track vital signs
echo    🚨 Emergency - Test emergency response
echo.
echo 🛑 Close this window when done testing
pause