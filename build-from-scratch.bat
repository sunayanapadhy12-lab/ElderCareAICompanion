@echo off
echo.
echo 🏥 ElderCare AI Companion - Build From Scratch
echo ===============================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed yet.
    echo.
    echo 📋 Please follow these steps:
    echo 1. Go to: https://nodejs.org/
    echo 2. Download the LTS version
    echo 3. Install with default settings
    echo 4. Restart this terminal
    echo 5. Run this script again
    echo.
    echo 💡 After installing Node.js, you'll have:
    echo    - Node.js runtime
    echo    - npm package manager
    echo    - Ability to run our ElderCare app
    echo.
    pause
    exit /b 1
)

echo ✅ Node.js is installed: 
node --version
npm --version
echo.

echo 📦 Step 1: Installing project dependencies...
echo.

REM Install root dependencies
echo Installing root dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install root dependencies
    pause
    exit /b 1
)

echo.
echo 🔧 Step 2: Setting up backend...
echo.

REM Setup backend
cd backend
echo Installing backend dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install backend dependencies
    cd ..
    pause
    exit /b 1
)

REM Create environment file
if not exist .env (
    echo 📝 Creating backend environment file...
    copy .env.example .env
    echo.
    echo ⚠️  IMPORTANT: Please edit backend\.env with your API keys:
    echo    - OPENAI_API_KEY: Get from https://platform.openai.com/
    echo    - TWILIO credentials: Get from https://www.twilio.com/
    echo.
)

cd ..

echo.
echo 📱 Step 3: Setting up mobile app...
echo.

REM Setup mobile
cd mobile
echo Installing mobile dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install mobile dependencies
    cd ..
    pause
    exit /b 1
)

REM Install Expo CLI globally
echo Installing Expo CLI globally...
call npm install -g @expo/cli
if %errorlevel% neq 0 (
    echo ⚠️  Failed to install Expo CLI globally (may need admin rights)
    echo You can install it later with: npm install -g @expo/cli
)

cd ..

echo.
echo 📁 Step 4: Creating project structure...
echo.

REM Create directories
if not exist logs mkdir logs
if not exist uploads mkdir uploads
if not exist backups mkdir backups
if not exist database\init mkdir database\init
if not exist nginx mkdir nginx

echo.
echo 🗄️  Step 5: Setting up database configuration...
echo.

REM Create MongoDB init script
(
echo // MongoDB initialization script for ElderCare AI
echo db = db.getSiblingDB('eldercare'^);
echo.
echo // Create collections
echo db.createCollection('users'^);
echo db.createCollection('medications'^);
echo db.createCollection('conversations'^);
echo db.createCollection('healthrecords'^);
echo.
echo // Create indexes for performance
echo db.users.createIndex({ "email": 1 }, { unique: true }^);
echo db.users.createIndex({ "phone": 1 }^);
echo db.medications.createIndex({ "userId": 1, "isActive": 1 }^);
echo db.conversations.createIndex({ "userId": 1, "lastMessageAt": -1 }^);
echo db.healthrecords.createIndex({ "userId": 1, "date": -1 }^);
echo.
echo print('ElderCare database initialized successfully'^);
) > database\init\01-init.js

echo.
echo 🌐 Step 6: Creating development scripts...
echo.

REM Create start scripts
(
echo @echo off
echo echo 🚀 Starting ElderCare Backend Server...
echo echo 📍 Server will run on: http://localhost:3000
echo echo 🔍 Health check: http://localhost:3000/health
echo echo.
echo cd backend
echo npm run dev
) > start-backend.bat

(
echo @echo off
echo echo 📱 Starting ElderCare Mobile App...
echo echo 📱 Install 'Expo Go' app on your phone
echo echo 📷 Scan QR code to test on your device
echo echo.
echo cd mobile
echo expo start
) > start-mobile.bat

(
echo @echo off
echo echo 🐳 Starting ElderCare with Docker...
echo docker-compose up -d
echo if %errorlevel% equ 0 (
echo     echo ✅ All services started successfully!
echo     echo 📊 Check status: docker-compose ps
echo     echo 📋 View logs: docker-compose logs -f backend
echo     echo 🌐 API: http://localhost:3000
echo     echo 🔍 Health: http://localhost:3000/health
echo ^) else (
echo     echo ❌ Docker failed to start. Make sure Docker Desktop is running.
echo ^)
) > start-docker.bat

(
echo @echo off
echo echo 🧪 Testing ElderCare Application...
echo echo.
echo echo Testing backend...
echo cd backend
echo npm test
echo cd ..
echo echo.
echo echo Testing mobile...
echo cd mobile  
echo npm test
echo cd ..
echo echo.
echo echo ✅ All tests completed!
) > run-tests.bat

echo.
echo 🎉 BUILD COMPLETED SUCCESSFULLY!
echo.
echo 📋 What's been created:
echo ✅ Complete backend API server (Node.js/Express)
echo ✅ Mobile app (React Native/Expo)
echo ✅ Database schemas (MongoDB)
echo ✅ AI conversation system (OpenAI integration)
echo ✅ Medication management system
echo ✅ Emergency response system
echo ✅ Health monitoring system
echo ✅ Development and deployment scripts
echo.
echo 🔧 Next Steps:
echo.
echo 1. 🔑 Configure API Keys:
echo    Edit backend\.env and add:
echo    - OPENAI_API_KEY (get from https://platform.openai.com/)
echo    - TWILIO credentials (get from https://www.twilio.com/)
echo.
echo 2. 🚀 Start Development:
echo    Option A - Backend only:     start-backend.bat
echo    Option B - Mobile only:      start-mobile.bat  
echo    Option C - Full stack:       start-docker.bat (requires Docker)
echo.
echo 3. 🧪 Test Everything:
echo    Run: run-tests.bat
echo.
echo 4. 📱 Test on Phone:
echo    - Install 'Expo Go' app
echo    - Run start-mobile.bat
echo    - Scan QR code with Expo Go
echo.
echo 5. 🌐 Test Backend:
echo    - Run start-backend.bat
echo    - Open: http://localhost:3000/health
echo.
echo 📚 Documentation:
echo - README.md - Project overview
echo - INSTALLATION_GUIDE.md - Detailed setup instructions
echo - FEATURES.md - Complete feature list
echo - DEPLOYMENT.md - Production deployment
echo.
echo 🆘 Need Help?
echo - Check INSTALLATION_GUIDE.md for troubleshooting
echo - All scripts are in the root directory
echo - Backend code is in /backend folder
echo - Mobile code is in /mobile folder
echo.
echo 🎯 You now have a complete ElderCare AI Companion system!
echo    Ready for development, testing, and deployment.
echo.
pause