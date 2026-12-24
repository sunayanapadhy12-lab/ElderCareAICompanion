@echo off
echo ========================================
echo 🔧 AWS CLI Setup for ElderCare AI
echo ========================================
echo.

echo This script will help you install and configure AWS CLI
echo.

REM Check if AWS CLI is already installed
aws --version >nul 2>&1
if errorlevel 1 (
    echo ❌ AWS CLI not found. Installing...
    echo.
    echo 📥 Downloading AWS CLI installer...
    
    REM Download AWS CLI installer
    powershell -Command "Invoke-WebRequest -Uri 'https://awscli.amazonaws.com/AWSCLIV2.msi' -OutFile 'AWSCLIV2.msi'"
    
    if exist "AWSCLIV2.msi" (
        echo ✅ Download complete. Starting installation...
        echo.
        echo 🚀 Installing AWS CLI (this may take a few minutes)...
        msiexec /i AWSCLIV2.msi /quiet /norestart
        
        echo ✅ AWS CLI installation complete!
        echo.
        echo 🔄 Please restart this script after installation completes
        del AWSCLIV2.msi
        pause
        exit /b
    ) else (
        echo ❌ Download failed. Please download manually from:
        echo https://awscli.amazonaws.com/AWSCLIV2.msi
        pause
        exit /b 1
    )
) else (
    echo ✅ AWS CLI is already installed
    aws --version
)

echo.
echo 🔐 Now let's configure your AWS credentials
echo.
echo You'll need:
echo • Access Key ID (from AWS Console → IAM → Users)
echo • Secret Access Key (from AWS Console → IAM → Users)
echo • Region: us-east-1 (recommended)
echo • Output format: json
echo.

set /p proceed="Do you have your AWS credentials ready? (y/n): "
if /i "%proceed%" neq "y" (
    echo.
    echo 📋 To get your credentials:
    echo 1. Go to AWS Console → IAM → Users
    echo 2. Create user: eldercare-deployment
    echo 3. Attach policy: AdministratorAccess
    echo 4. Create access key
    echo 5. Copy Access Key ID and Secret Access Key
    echo 6. Run this script again
    pause
    exit /b
)

echo.
echo 🔧 Configuring AWS CLI...
aws configure

echo.
echo 🧪 Testing AWS connection...
aws sts get-caller-identity

if errorlevel 1 (
    echo ❌ AWS configuration failed!
    echo Please check your credentials and try again
    pause
    exit /b 1
) else (
    echo ✅ AWS CLI configured successfully!
    echo.
    echo 🎉 You're ready to deploy ElderCare AI to AWS!
    echo.
    echo Next steps:
    echo 1. Run: QUICK_AWS_CONNECT.bat (for quick setup)
    echo 2. Or run: DEPLOY_TO_AWS_NOW.bat (for full deployment)
)

pause