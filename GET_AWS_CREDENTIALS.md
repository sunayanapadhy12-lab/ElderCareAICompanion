# 🔑 Get AWS Credentials - Step by Step

## **You Are Here:** AWS CLI is working, now need credentials

## 📋 **Follow These Exact Steps:**

### **Step 1: Go to AWS Console**
- Open your AWS Console browser tab
- Make sure you're logged in

### **Step 2: Navigate to IAM**
1. In the **search bar at the top**, type: `IAM`
2. **Click on "IAM"** from the dropdown

### **Step 3: Create User**
1. In the left sidebar, **click "Users"**
2. **Click the blue "Create user" button**

### **Step 4: User Details**
1. **User name:** `eldercare-deployment`
2. **Check the box:** "Provide user access to the AWS Management Console" 
3. **Select:** "I want to create an IAM user"
4. **Click "Next"**

### **Step 5: Set Permissions**
1. **Select:** "Attach policies directly"
2. **In the search box**, type: `AdministratorAccess`
3. **Check the box** next to "AdministratorAccess"
4. **Click "Next"**

### **Step 6: Review and Create**
1. **Review the settings**
2. **Click "Create user"**

### **Step 7: Get Access Keys**
1. **Click on the user** you just created (`eldercare-deployment`)
2. **Click the "Security credentials" tab**
3. **Scroll down to "Access keys"**
4. **Click "Create access key"**
5. **Select:** "Command Line Interface (CLI)"
6. **Check the confirmation box**
7. **Click "Next"**
8. **Click "Create access key"**

### **Step 8: COPY YOUR CREDENTIALS**
**🚨 IMPORTANT - Copy these NOW (you won't see them again):**

- **Access Key ID:** `AKIA...` (copy this)
- **Secret Access Key:** `...` (copy this)

**Save them in a text file temporarily**

### **Step 9: Run Deployment**
**After you have both keys:**

1. **Run this command:**
   ```bash
   ./DIRECT_AWS_SETUP.bat
   ```

2. **When prompted, enter:**
   - Access Key ID: [paste your key]
   - Secret Access Key: [paste your secret]
   - Region: `us-east-1`
   - Output format: `json`

3. **Choose deployment option:**
   - Option 1: Quick (15 minutes)
   - Option 2: Full (45 minutes)

## 🎯 **Result:**
Your ElderCare AI will be live on AWS with:
- ✅ Public URL accessible worldwide
- ✅ Voice recognition in 10 languages
- ✅ Fall detection with cloud processing
- ✅ AI chat powered by AWS
- ✅ Enterprise security and scaling

## 🚀 **Ready?**
Go get those credentials from IAM now!