# 🚀 ElderCare AI Companion - Manual Start Guide

## ✅ Current Status:
- ✅ **Backend Server**: RUNNING on http://localhost:3000
- 📱 **Mobile App**: Ready to start

## 📱 **Starting the Mobile App - Step by Step:**

### **Method 1: Using Command Prompt (Recommended)**

1. **Open a NEW Command Prompt** (cmd)
2. **Navigate to the project directory:**
   ```cmd
   cd C:\Users\sunay\OneDrive\Desktop\project
   ```

3. **Go to mobile directory:**
   ```cmd
   cd mobile
   ```

4. **Start Expo development server:**
   ```cmd
   npx expo start
   ```

### **Method 2: Using PowerShell**

1. **Open a NEW PowerShell window**
2. **Navigate to the project:**
   ```powershell
   cd C:\Users\sunay\OneDrive\Desktop\project\mobile
   ```

3. **Start Expo:**
   ```powershell
   npx expo start
   ```

### **Method 3: Direct Expo Command**

1. **Open Command Prompt**
2. **Run directly:**
   ```cmd
   cd C:\Users\sunay\OneDrive\Desktop\project\mobile && npx expo start
   ```

## 📲 **What Happens Next:**

### **When Expo Starts Successfully:**
- ✅ You'll see "Metro waiting on exp://..."
- ✅ A QR code will appear in the terminal
- ✅ Development server starts on port 8081
- ✅ You'll see options to press 'a' for Android, 'i' for iOS, etc.

### **Testing on Your Phone:**

1. **Install Expo Go:**
   - **iPhone**: App Store → Search "Expo Go" → Install
   - **Android**: Play Store → Search "Expo Go" → Install

2. **Connect to the App:**
   - **iPhone**: Open Camera app → Point at QR code → Tap notification
   - **Android**: Open Expo Go app → Tap "Scan QR Code" → Scan the code

3. **Your ElderCare App Loads!** 🎉

## 🎯 **Expected Output When Starting:**

```
📱 Starting ElderCare Mobile App...

Starting Metro Bundler...
Metro waiting on exp://192.168.x.x:8081

┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                              │
│   To run the app with live reloading, choose one of:                        │
│                                                                              │
│   • Scan the QR code above with Expo Go (Android) or the Camera app (iOS)   │
│   • Press a │ open Android                                                   │
│   • Press i │ open iOS simulator                                             │
│   • Press w │ open web                                                       │
│                                                                              │
│   • Press r │ reload app                                                     │
│   • Press m │ toggle menu                                                    │
│   • Press d │ show developer tools                                           │
│   • Press shift+d │ toggle auto opening developer tools on startup          │
│                                                                              │
│   • Press ? │ show all commands                                              │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘

Logs for your project will appear below. Press Ctrl+C to exit.
```

## 🔧 **Troubleshooting:**

### **If "npx expo start" doesn't work:**

1. **Try installing Expo CLI globally again:**
   ```cmd
   npm install -g @expo/cli
   ```

2. **Use the local Expo:**
   ```cmd
   cd mobile
   node_modules\.bin\expo start
   ```

3. **Check if Node.js path is correct:**
   ```cmd
   node --version
   npm --version
   ```

### **If you get permission errors:**
1. **Run Command Prompt as Administrator**
2. **Or try PowerShell as Administrator**

### **If port conflicts occur:**
```cmd
npx expo start --port 8082
```

## 🎊 **Once Both Are Running:**

### **Backend Server**: ✅ http://localhost:3000
### **Mobile App**: ✅ Expo development server with QR code
### **Your Phone**: 📱 ElderCare AI Companion app loaded via Expo Go

## 🧪 **Testing Features:**

1. **Registration/Login** - Create account and sign in
2. **AI Chat** - Talk to the AI companion
3. **Medications** - Add medications and reminders
4. **Emergency** - Test emergency button and contacts
5. **Health** - Add vital signs and symptoms
6. **Settings** - Adjust themes and accessibility

## 💡 **Pro Tips:**

- **Keep both terminals open** (backend + mobile)
- **Use a real phone** for best testing experience
- **The app works offline** for core features
- **Shake your phone** to open developer menu in Expo Go
- **Press 'r' in terminal** to reload the app

---

## 🎯 **Your Next Action:**

**Open a new Command Prompt and run:**
```cmd
cd C:\Users\sunay\OneDrive\Desktop\project\mobile
npx expo start
```

**Then scan the QR code with Expo Go on your phone!** 📱✨

Your ElderCare AI Companion will be running and ready to test! 🚀