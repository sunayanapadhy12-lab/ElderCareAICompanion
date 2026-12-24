@echo off
echo 🏥 ElderCare AI Companion - Setup Script
echo ========================================

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18+ first.
    pause
    exit /b 1
)

echo ✅ Node.js detected

REM Check if Docker is installed
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  Docker is not installed. Some features may not work.
    echo    Please install Docker and Docker Compose for full functionality.
) else (
    echo ✅ Docker detected
)

REM Install root dependencies
echo 📦 Installing root dependencies...
call npm install

REM Setup backend
echo 🔧 Setting up backend...
cd backend

REM Install backend dependencies
call npm install

REM Create environment file if it doesn't exist
if not exist .env (
    echo 📝 Creating backend environment file...
    copy .env.example .env
    echo ⚠️  Please update backend/.env with your API keys and configuration
)

cd ..

REM Setup mobile app
echo 📱 Setting up mobile app...
cd mobile

REM Install mobile dependencies
call npm install

REM Check if Expo CLI is installed globally
expo --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 📦 Installing Expo CLI globally...
    call npm install -g @expo/cli
)

cd ..

REM Create necessary directories
echo 📁 Creating directories...
if not exist logs mkdir logs
if not exist uploads mkdir uploads
if not exist backups mkdir backups
if not exist database\init mkdir database\init
if not exist nginx mkdir nginx

REM Create MongoDB initialization script
echo 🗄️  Setting up database initialization...
(
echo // MongoDB initialization script
echo db = db.getSiblingDB('eldercare'^);
echo.
echo // Create collections
echo db.createCollection('users'^);
echo db.createCollection('medications'^);
echo db.createCollection('conversations'^);
echo db.createCollection('healthrecords'^);
echo.
echo // Create indexes for better performance
echo db.users.createIndex({ "email": 1 }, { unique: true }^);
echo db.users.createIndex({ "phone": 1 }^);
echo db.medications.createIndex({ "userId": 1, "isActive": 1 }^);
echo db.conversations.createIndex({ "userId": 1, "lastMessageAt": -1 }^);
echo db.healthrecords.createIndex({ "userId": 1, "date": -1 }^);
echo db.healthrecords.createIndex({ "userId": 1, "type": 1, "date": -1 }^);
echo.
echo print('Database initialized successfully'^);
) > database\init\01-init.js

REM Create nginx configuration
echo 🌐 Setting up nginx configuration...
(
echo events {
echo     worker_connections 1024;
echo }
echo.
echo http {
echo     upstream backend {
echo         server backend:3000;
echo     }
echo.
echo     server {
echo         listen 80;
echo         server_name localhost;
echo.
echo         # Security headers
echo         add_header X-Frame-Options DENY;
echo         add_header X-Content-Type-Options nosniff;
echo         add_header X-XSS-Protection "1; mode=block";
echo.
echo         # API routes
echo         location /api/ {
echo             proxy_pass http://backend;
echo             proxy_set_header Host $host;
echo             proxy_set_header X-Real-IP $remote_addr;
echo             proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
echo             proxy_set_header X-Forwarded-Proto $scheme;
echo         }
echo.
echo         # Socket.io
echo         location /socket.io/ {
echo             proxy_pass http://backend;
echo             proxy_http_version 1.1;
echo             proxy_set_header Upgrade $http_upgrade;
echo             proxy_set_header Connection "upgrade";
echo             proxy_set_header Host $host;
echo             proxy_set_header X-Real-IP $remote_addr;
echo             proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
echo             proxy_set_header X-Forwarded-Proto $scheme;
echo         }
echo.
echo         # Health check
echo         location /health {
echo             proxy_pass http://backend;
echo         }
echo.
echo         # Default response
echo         location / {
echo             return 200 'ElderCare AI Companion API';
echo             add_header Content-Type text/plain;
echo         }
echo     }
echo }
) > nginx\nginx.conf

REM Create development scripts
echo 📜 Creating development scripts...

REM Backend development script
(
echo @echo off
echo echo 🚀 Starting ElderCare Backend...
echo cd backend
echo npm run dev
) > start-backend.bat

REM Mobile development script
(
echo @echo off
echo echo 📱 Starting ElderCare Mobile App...
echo cd mobile
echo expo start
) > start-mobile.bat

REM Docker development script
(
echo @echo off
echo echo 🐳 Starting ElderCare with Docker...
echo docker-compose up -d
echo echo ✅ Services started!
echo echo 📊 Check status: docker-compose ps
echo echo 📋 View logs: docker-compose logs -f
echo echo 🌐 API available at: http://localhost:3000
) > start-docker.bat

REM Create .gitignore if it doesn't exist
if not exist .gitignore (
    echo 📝 Creating .gitignore...
    (
    echo # Dependencies
    echo node_modules/
    echo */node_modules/
    echo.
    echo # Environment files
    echo .env
    echo .env.local
    echo .env.production
    echo backend/.env
    echo.
    echo # Logs
    echo logs/
    echo *.log
    echo npm-debug.log*
    echo.
    echo # Runtime data
    echo pids/
    echo *.pid
    echo *.seed
    echo *.pid.lock
    echo.
    echo # Coverage directory used by tools like istanbul
    echo coverage/
    echo.
    echo # Uploads and user data
    echo uploads/
    echo backups/
    echo.
    echo # Database data
    echo data/
    echo.
    echo # OS generated files
    echo .DS_Store
    echo .DS_Store?
    echo ._*
    echo .Spotlight-V100
    echo .Trashes
    echo ehthumbs.db
    echo Thumbs.db
    echo.
    echo # IDE files
    echo .vscode/
    echo .idea/
    echo *.swp
    echo *.swo
    echo.
    echo # Mobile specific
    echo mobile/.expo/
    echo mobile/dist/
    echo mobile/web-build/
    echo.
    echo # Docker
    echo .docker/
    echo.
    echo # SSL certificates
    echo nginx/ssl/
    ) > .gitignore
)

echo.
echo 🎉 Setup completed successfully!
echo.
echo 📋 Next Steps:
echo 1. Update backend\.env with your API keys:
echo    - OPENAI_API_KEY (for AI conversations)
echo    - TWILIO credentials (for SMS notifications)
echo    - MONGODB_URI (if using external MongoDB)
echo.
echo 2. Choose your development method:
echo    🐳 Docker (recommended): start-docker.bat
echo    🔧 Manual backend: start-backend.bat
echo    📱 Mobile app: start-mobile.bat
echo.
echo 3. For production deployment, see DEPLOYMENT.md
echo.
echo 📚 Documentation:
echo    - README.md - Project overview
echo    - FEATURES.md - Complete feature list
echo    - DEPLOYMENT.md - Production deployment guide
echo.
echo 🆘 Need help? Check the documentation or create an issue on GitHub
echo.
pause