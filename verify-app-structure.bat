@echo off
echo 🔍 ElderCare AI Companion - Structure Verification
echo.

echo Checking project structure...
echo.

echo ✅ Backend Components:
if exist "backend\server.js" (echo   ✅ Server.js - Main backend server) else (echo   ❌ Server.js missing)
if exist "backend\package.json" (echo   ✅ Package.json - Dependencies) else (echo   ❌ Package.json missing)
if exist "backend\.env.example" (echo   ✅ Environment config template) else (echo   ❌ Environment config missing)

echo.
echo ✅ Backend Routes:
if exist "backend\routes\auth.js" (echo   ✅ Authentication routes) else (echo   ❌ Auth routes missing)
if exist "backend\routes\medications.js" (echo   ✅ Medication management) else (echo   ❌ Medication routes missing)
if exist "backend\routes\emergency.js" (echo   ✅ Emergency system) else (echo   ❌ Emergency routes missing)
if exist "backend\routes\health.js" (echo   ✅ Health monitoring) else (echo   ❌ Health routes missing)
if exist "backend\routes\conversations.js" (echo   ✅ AI conversations) else (echo   ❌ Conversation routes missing)

echo.
echo ✅ Database Models:
if exist "backend\models\User.js" (echo   ✅ User model) else (echo   ❌ User model missing)
if exist "backend\models\Medication.js" (echo   ✅ Medication model) else (echo   ❌ Medication model missing)
if exist "backend\models\HealthRecord.js" (echo   ✅ Health record model) else (echo   ❌ Health model missing)
if exist "backend\models\Conversation.js" (echo   ✅ Conversation model) else (echo   ❌ Conversation model missing)

echo.
echo ✅ Mobile App Components:
if exist "mobile\App.js" (echo   ✅ Main app component) else (echo   ❌ Main app missing)
if exist "mobile\package.json" (echo   ✅ Mobile dependencies) else (echo   ❌ Mobile package.json missing)
if exist "mobile\app.json" (echo   ✅ Expo configuration) else (echo   ❌ Expo config missing)

echo.
echo ✅ Mobile Screens:
if exist "mobile\src\screens\LoginScreen.js" (echo   ✅ Login screen) else (echo   ❌ Login screen missing)
if exist "mobile\src\screens\HomeScreen.js" (echo   ✅ Home screen) else (echo   ❌ Home screen missing)
if exist "mobile\src\screens\ConversationScreen.js" (echo   ✅ AI chat screen) else (echo   ❌ Chat screen missing)
if exist "mobile\src\screens\MedicationScreen.js" (echo   ✅ Medication screen) else (echo   ❌ Medication screen missing)
if exist "mobile\src\screens\EmergencyScreen.js" (echo   ✅ Emergency screen) else (echo   ❌ Emergency screen missing)
if exist "mobile\src\screens\HealthScreen.js" (echo   ✅ Health screen) else (echo   ❌ Health screen missing)

echo.
echo ✅ Mobile Services:
if exist "mobile\src\services\authService.js" (echo   ✅ Authentication service) else (echo   ❌ Auth service missing)
if exist "mobile\src\services\medicationService.js" (echo   ✅ Medication service) else (echo   ❌ Medication service missing)
if exist "mobile\src\services\emergencyService.js" (echo   ✅ Emergency service) else (echo   ❌ Emergency service missing)
if exist "mobile\src\services\healthService.js" (echo   ✅ Health service) else (echo   ❌ Health service missing)
if exist "mobile\src\services\conversationService.js" (echo   ✅ Conversation service) else (echo   ❌ Conversation service missing)

echo.
echo ✅ Startup Scripts:
if exist "start-backend-simple.bat" (echo   ✅ Backend startup script) else (echo   ❌ Backend script missing)
if exist "start-mobile-simple.bat" (echo   ✅ Mobile startup script) else (echo   ❌ Mobile script missing)

echo.
echo ✅ Documentation:
if exist "README.md" (echo   ✅ Project README) else (echo   ❌ README missing)
if exist "FEATURES.md" (echo   ✅ Features documentation) else (echo   ❌ Features doc missing)
if exist "APPLICATION_TEST_GUIDE.md" (echo   ✅ Testing guide) else (echo   ❌ Test guide missing)

echo.
echo 🎯 Structure Verification Complete!
echo.

echo 📊 Application Features Included:
echo   🤖 AI Companion with empathetic conversations
echo   💊 Smart medication management and reminders
echo   🚨 Emergency response system with alerts
echo   📊 Health monitoring and vital signs tracking
echo   📱 Cross-platform mobile app (iOS/Android)
echo   🔧 Real-time communication with Socket.io
echo   🎨 Accessibility features for elderly users
echo   🔐 Secure authentication and data protection

echo.
echo 🚀 Ready to Test!
echo.
echo Next Steps:
echo 1. Install Node.js from: https://nodejs.org/
echo 2. Restart your computer
echo 3. Run: start-backend-simple.bat
echo 4. Run: start-mobile-simple.bat
echo 5. Install "Expo Go" on your phone
echo 6. Scan QR code and test the app!
echo.
echo See APPLICATION_TEST_GUIDE.md for detailed testing instructions.
echo.
pause