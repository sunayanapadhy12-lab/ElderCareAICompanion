# 🚀 ElderCare AI Companion - Build and Run Guide

## 🎯 Complete Build Instructions

### Step 1: Install Prerequisites

**1. Install Node.js (Required)**
- Go to: https://nodejs.org/
- Download LTS version (18.x or 20.x)
- Install with default settings
- Verify: Open new terminal and run `node --version` and `npm --version`

**2. Install Git (Recommended)**
- Go to: https://git-scm.com/download/win
- Install with default settings

### Step 2: Run the Build Script

Open PowerShell in the project directory and run:

```powershell
# Run the automated build script
.\build-from-scratch.bat
```

This script will:
- ✅ Check Node.js installation
- 📦 Install all dependencies (backend + mobile)
- 🔧 Set up environment files
- 📁 Create necessary directories
- 🗄️ Configure database initialization
- 📜 Create development scripts

### Step 3: Configure API Keys

Edit `backend\.env` file and add your API keys:

```env
# OpenAI API Key (Required for AI conversations)
OPENAI_API_KEY=your-openai-api-key-here

# Twilio (Required for SMS notifications)
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=your-twilio-phone-number

# JWT Secret (Change this!)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

**Getting API Keys:**

**OpenAI API Key:**
1. Go to: https://platform.openai.com/
2. Sign up/login
3. Go to API Keys section
4. Create new API key
5. Copy and paste into .env file

**Twilio (for SMS):**
1. Go to: https://www.twilio.com/
2. Sign up for free account
3. Get Account SID and Auth Token from dashboard
4. Get a Twilio phone number
5. Add to .env file

### Step 4: Start the Application

You have several options to run the application:

#### Option A: Full Stack with Docker (Recommended)
```powershell
# Start all services with Docker
.\start-docker.bat
```

#### Option B: Manual Development
```powershell
# Terminal 1: Start Backend
.\start-backend.bat

# Terminal 2: Start Mobile App
.\start-mobile.bat
```

#### Option C: Individual Services
```powershell
# Backend only
cd backend
npm run dev

# Mobile only
cd mobile
expo start
```

### Step 5: Test the Application

**Test Backend:**
1. Open browser to: http://localhost:3000/health
2. Should see: `{"status":"OK","timestamp":"...","uptime":...}`

**Test Mobile App:**
1. Install "Expo Go" app on your phone from app store
2. Run `.\start-mobile.bat`
3. Scan QR code with Expo Go app
4. App should load on your phone

## 📱 Mobile App Testing

### On Physical Device (Recommended)
1. Install "Expo Go" from App Store/Play Store
2. Run `expo start` in mobile directory
3. Scan QR code with Expo Go
4. Test all features on real device

### On Emulator
**Android Emulator:**
1. Install Android Studio
2. Set up Android emulator
3. Run `expo start --android`

**iOS Simulator (Mac only):**
1. Install Xcode
2. Run `expo start --ios`

## 🧪 Testing Features

### 1. User Registration/Login
- Create new account
- Login with credentials
- Test authentication flow

### 2. AI Conversations
- Start new conversation
- Test emergency detection
- Try different conversation topics

### 3. Medication Management
- Add medications
- Set reminders
- Test notification system

### 4. Emergency System
- Test emergency button
- Configure emergency contacts
- Test SMS notifications (requires Twilio)

### 5. Health Monitoring
- Add vital signs
- Log symptoms
- View health trends

## 🔧 Development Workflow

### Daily Development
```powershell
# Start development servers
.\start-backend.bat    # Terminal 1
.\start-mobile.bat     # Terminal 2

# Make code changes
# Test on phone/emulator
# Check backend logs
```

### Code Structure
```
eldercare-ai/
├── backend/           # Node.js API
│   ├── models/       # Database schemas
│   ├── routes/       # API endpoints
│   ├── services/     # Business logic
│   └── server.js     # Main server
├── mobile/           # React Native app
│   ├── src/
│   │   ├── screens/  # App screens
│   │   ├── services/ # API calls
│   │   └── contexts/ # State management
│   └── App.js        # Main app
└── database/         # DB initialization
```

## 🐛 Troubleshooting

### Common Issues

**1. "node is not recognized"**
- Node.js not installed or not in PATH
- Restart PowerShell after installing Node.js
- Reinstall Node.js with "Add to PATH" checked

**2. "npm install fails"**
- Run PowerShell as Administrator
- Clear npm cache: `npm cache clean --force`
- Delete node_modules and reinstall

**3. "Port 3000 already in use"**
- Kill existing process: `netstat -ano | findstr :3000`
- Change port in backend/server.js
- Restart backend server

**4. "Expo CLI not found"**
- Install globally: `npm install -g @expo/cli`
- Restart terminal
- Check PATH environment variable

**5. "MongoDB connection failed"**
- Install MongoDB locally OR use MongoDB Atlas
- Check connection string in .env file
- Ensure MongoDB service is running

**6. "OpenAI API errors"**
- Check API key in .env file
- Verify API key is valid
- Check OpenAI account credits

### Reset Everything
```powershell
# Delete all node_modules
Remove-Item -Recurse -Force node_modules, backend\node_modules, mobile\node_modules

# Reinstall everything
npm install
cd backend && npm install && cd ..
cd mobile && npm install && cd ..
```

### Check Logs
```powershell
# Backend logs
cd backend
npm run dev

# Mobile logs
cd mobile
expo start --clear
```

## 📦 Building for Production

### Backend Production Build
```powershell
cd backend
npm run build
npm start
```

### Mobile App Production Build
```powershell
cd mobile

# Install EAS CLI
npm install -g @expo/cli

# Build for Android
eas build --platform android

# Build for iOS
eas build --platform ios
```

## 🚀 Deployment

### Backend Deployment
- See DEPLOYMENT.md for detailed instructions
- Options: AWS, Google Cloud, Heroku, DigitalOcean

### Mobile App Store Submission
```powershell
cd mobile

# Submit to Google Play Store
eas submit --platform android

# Submit to Apple App Store
eas submit --platform ios
```

## 📊 Monitoring

### Development Monitoring
- Backend: http://localhost:3000/health
- Mobile: Expo development tools
- Database: MongoDB Compass (if using local MongoDB)

### Production Monitoring
- Set up application monitoring (New Relic, DataDog)
- Configure error tracking (Sentry)
- Set up uptime monitoring

## 🆘 Getting Help

### Documentation
- README.md - Project overview
- FEATURES.md - Complete feature list
- DEPLOYMENT.md - Production deployment
- INSTALLATION_GUIDE.md - Detailed setup

### Support Channels
- Check error messages carefully
- Search online for specific errors
- Review project documentation
- Create GitHub issues for bugs

### Useful Commands
```powershell
# Check versions
node --version
npm --version
expo --version

# Clear caches
npm cache clean --force
expo start --clear

# Reset Expo
expo r -c

# View running processes
netstat -ano | findstr :3000
```

## ✅ Success Checklist

- [ ] Node.js installed and working
- [ ] All dependencies installed successfully
- [ ] Environment variables configured
- [ ] Backend server starts without errors
- [ ] Mobile app loads in Expo Go
- [ ] Can create user account
- [ ] AI conversations work (with OpenAI API key)
- [ ] Medication reminders function
- [ ] Emergency system configured
- [ ] Health tracking works

## 🎉 You're Ready!

Once everything is working:
1. **Customize** the app for your specific needs
2. **Test** all features thoroughly
3. **Deploy** to production when ready
4. **Submit** to app stores for distribution

Your ElderCare AI Companion is now ready for development and testing!