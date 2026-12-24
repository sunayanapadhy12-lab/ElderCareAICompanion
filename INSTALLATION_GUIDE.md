# 🚀 ElderCare AI Companion - Complete Installation Guide

## Prerequisites Installation

### 1. Install Node.js (Required)

**Step 1: Download Node.js**
1. Go to: https://nodejs.org/
2. Click "Download Node.js (LTS)" - this is the recommended version
3. Save the installer file (e.g., `node-v18.18.0-x64.msi`)

**Step 2: Install Node.js**
1. Run the downloaded installer
2. Click "Next" through the setup wizard
3. ✅ Make sure "Add to PATH" is checked
4. ✅ Make sure "npm package manager" is checked
5. Click "Install" and wait for completion
6. Click "Finish"

**Step 3: Verify Installation**
1. Open a NEW PowerShell window (important - must be new)
2. Run these commands:
```powershell
node --version
npm --version
```
You should see version numbers like:
```
v18.18.0
9.8.1
```

### 2. Install Git (Recommended)

**Download and Install:**
1. Go to: https://git-scm.com/download/win
2. Download Git for Windows
3. Install with default settings

### 3. Install Visual Studio Code (Recommended)

**Download and Install:**
1. Go to: https://code.visualstudio.com/
2. Download VS Code
3. Install with default settings

**Useful Extensions:**
- ES7+ React/Redux/React-Native snippets
- Prettier - Code formatter
- Auto Rename Tag
- Bracket Pair Colorizer

## Project Setup

### Option A: Automated Setup (Recommended)

Once Node.js is installed, run:
```powershell
# Navigate to project directory
cd C:\Users\sunay\OneDrive\Desktop\project

# Run setup script
.\setup.bat
```

### Option B: Manual Setup

If the automated setup doesn't work, follow these steps:

**1. Install Dependencies**
```powershell
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Install mobile dependencies
cd mobile
npm install
npm install -g @expo/cli
cd ..
```

**2. Set Up Environment**
```powershell
# Copy environment template
copy backend\.env.example backend\.env
```

**3. Edit Environment File**
Open `backend\.env` and add your API keys:
```env
# Database
MONGODB_URI=mongodb://localhost:27017/eldercare
REDIS_URL=redis://localhost:6379

# JWT Secret (change this!)
JWT_SECRET=your-super-secret-jwt-key-change-this

# OpenAI API Key (get from https://platform.openai.com/)
OPENAI_API_KEY=your-openai-api-key-here

# Twilio (for SMS - get from https://www.twilio.com/)
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=your-twilio-phone-number
```

## Getting API Keys

### OpenAI API Key (Required for AI conversations)
1. Go to: https://platform.openai.com/
2. Sign up or log in
3. Go to API Keys section
4. Create a new API key
5. Copy and paste into `.env` file

### Twilio (Required for SMS notifications)
1. Go to: https://www.twilio.com/
2. Sign up for free account
3. Get your Account SID and Auth Token from dashboard
4. Get a Twilio phone number
5. Add to `.env` file

### MongoDB (Optional - uses local by default)
1. Go to: https://www.mongodb.com/atlas
2. Create free cluster
3. Get connection string
4. Add to `.env` file

## Running the Application

### Development Mode

**Start Backend:**
```powershell
cd backend
npm run dev
```
Backend will run on: http://localhost:3000

**Start Mobile App (in new terminal):**
```powershell
cd mobile
expo start
```
This opens Expo development server

**Start with Docker (Alternative):**
```powershell
docker-compose up -d
```

### Testing the Setup

**Test Backend:**
1. Open browser to: http://localhost:3000/health
2. Should see: `{"status":"OK","timestamp":"...","uptime":...}`

**Test Mobile App:**
1. Install Expo Go app on your phone
2. Scan QR code from Expo development server
3. App should load on your phone

## Troubleshooting

### Common Issues

**1. "node is not recognized"**
- Node.js not installed or not in PATH
- Restart PowerShell after installing Node.js
- Reinstall Node.js with "Add to PATH" checked

**2. "npm install fails"**
- Run as Administrator
- Clear npm cache: `npm cache clean --force`
- Delete node_modules and try again

**3. "Port already in use"**
- Kill process using port: `netstat -ano | findstr :3000`
- Change port in backend/server.js

**4. "MongoDB connection failed"**
- Install MongoDB locally or use MongoDB Atlas
- Check connection string in .env file

**5. "Expo CLI not found"**
- Install globally: `npm install -g @expo/cli`
- Restart terminal

### Getting Help

**Check Logs:**
```powershell
# Backend logs
cd backend
npm run dev

# Mobile logs
cd mobile
expo start --clear
```

**Reset Everything:**
```powershell
# Delete node_modules
rmdir /s node_modules
rmdir /s backend\node_modules
rmdir /s mobile\node_modules

# Reinstall
npm install
cd backend && npm install && cd ..
cd mobile && npm install && cd ..
```

## Next Steps

Once everything is installed and running:

1. **Configure API Keys** in `backend\.env`
2. **Test Features**:
   - User registration/login
   - AI conversations
   - Medication reminders
   - Emergency system
   - Health tracking
3. **Customize** for your needs
4. **Deploy** to production (see DEPLOYMENT.md)

## Development Workflow

**Daily Development:**
```powershell
# Start backend
cd backend
npm run dev

# In new terminal, start mobile
cd mobile
expo start

# Make changes to code
# Test on phone/emulator
# Commit changes with git
```

**Before Deployment:**
```powershell
# Run tests
npm test

# Build for production
npm run build

# Deploy (see DEPLOYMENT.md)
```

## Support

If you encounter issues:
1. Check this guide first
2. Look at error messages carefully
3. Search online for specific error messages
4. Check project documentation
5. Create an issue on GitHub

Remember: Most issues are related to:
- Node.js not properly installed
- Missing API keys
- Port conflicts
- Network/firewall issues