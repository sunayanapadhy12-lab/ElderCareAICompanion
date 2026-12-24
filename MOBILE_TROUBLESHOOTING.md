# 🔧 Mobile App Troubleshooting Guide

## ❌ **Current Issue: "npx is not recognized"**

This error means Node.js/npm is not properly installed or not in your system PATH.

## 🛠️ **Solution Steps:**

### **Step 1: Verify Node.js Installation**

1. **Open Command Prompt (cmd)** - NOT PowerShell
2. **Test Node.js:**
   ```cmd
   node --version
   npm --version
   ```

### **Step 2: If Node.js Commands Don't Work**

#### **Option A: Reinstall Node.js (Recommended)**
1. **Download Node.js** from: https://nodejs.org/
2. **Choose "LTS" version** (currently v20.x.x)
3. **Run installer** and check "Add to PATH" option
4. **Restart your computer** after installation
5. **Test again:**
   ```cmd
   node --version
   npm --version
   ```

#### **Option B: Fix PATH Environment Variable**
1. **Press Windows + R** → type `sysdm.cpl` → Enter
2. **Click "Environment Variables"**
3. **In "System Variables"** → find "Path" → Edit
4. **Add Node.js path** (usually `C:\Program Files\nodejs`)
5. **Restart Command Prompt**

### **Step 3: Once Node.js Works**

1. **Navigate to project:**
   ```cmd
   cd C:\Users\sunay\OneDrive\Desktop\project
   ```

2. **Go to mobile directory:**
   ```cmd
   cd mobile
   ```

3. **Install Expo CLI globally:**
   ```cmd
   npm install -g @expo/cli
   ```

4. **Start the mobile app:**
   ```cmd
   npx expo start
   ```

## 🎯 **Expected Success Output:**

```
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
└──────────────────────────────────────────────────────────────────────────────┘
```

## 📱 **Testing on Your Phone:**

1. **Install Expo Go:**
   - **iPhone**: App Store → "Expo Go"
   - **Android**: Play Store → "Expo Go"

2. **Scan QR Code:**
   - **iPhone**: Camera app → point at QR code
   - **Android**: Expo Go app → "Scan QR Code"

3. **Your ElderCare app loads!** 🎉

## 🔄 **Alternative Methods:**

### **Method 1: Use the batch file**
```cmd
test-mobile-start.bat
```

### **Method 2: Direct npm commands**
```cmd
cd mobile
npm start
```

### **Method 3: Use local Expo**
```cmd
cd mobile
node_modules\.bin\expo start
```

## 🚨 **Common Issues & Solutions:**

### **"Metro bundler failed to start"**
- **Solution**: Clear cache with `npx expo start --clear`

### **"Port 8081 is already in use"**
- **Solution**: Use different port `npx expo start --port 8082`

### **"Cannot resolve module"**
- **Solution**: Delete `node_modules` and reinstall:
  ```cmd
  cd mobile
  rmdir /s /q node_modules
  npm install
  ```

### **"Expo Go can't connect"**
- **Solution**: Make sure phone and computer are on same WiFi network

## ✅ **Quick Test:**

Run this command to test everything:
```cmd
cd C:\Users\sunay\OneDrive\Desktop\project && test-mobile-start.bat
```

## 🎊 **Once Working:**

You'll see:
- ✅ Metro bundler running
- ✅ QR code displayed
- ✅ Development server on port 8081
- ✅ Options to press 'a', 'i', 'w', etc.

**Then scan the QR code with Expo Go and your ElderCare AI Companion will load on your phone!** 📱✨

---

## 🆘 **Still Having Issues?**

1. **Restart your computer** after Node.js installation
2. **Use Command Prompt (cmd)** instead of PowerShell
3. **Make sure you're in the right directory**
4. **Check your internet connection** for npm downloads
5. **Try running as Administrator**

The app is ready - we just need to get Node.js working properly! 🚀