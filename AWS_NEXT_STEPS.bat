@echo off
echo ========================================
echo 🚀 ElderCare AI - AWS Deployment Steps
echo ========================================
echo.

echo You've created your AWS Console login! Here's what to do next:
echo.

echo 📋 Step 1: Get AWS Credentials
echo ==============================
echo 1. In AWS Console, search for "IAM"
echo 2. Click "Users" → "Create user"
echo 3. Username: eldercare-deployment
echo 4. Enable "Programmatic access"
echo 5. Attach policy: "AdministratorAccess"
echo 6. Save your Access Key ID and Secret Access Key
echo.

echo 🔧 Step 2: Setup AWS CLI
echo =========================
set /p setup_cli="Run AWS CLI setup now? (y/n): "
if /i "%setup_cli%"=="y" (
    call SETUP_AWS_CLI.bat
    if errorlevel 1 exit /b 1
)

echo.
echo 🚀 Step 3: Deploy to AWS
echo ========================
echo Choose your deployment option:
echo.
echo 1. Quick Connect (15 minutes) - Basic AWS setup
echo 2. Full Deployment (45 minutes) - Complete AWS infrastructure
echo 3. Check Status - See what's already deployed
echo.

set /p choice="Enter your choice (1/2/3): "

if "%choice%"=="1" (
    echo.
    echo 🚀 Starting Quick AWS Connection...
    call QUICK_AWS_CONNECT.bat
) else if "%choice%"=="2" (
    echo.
    echo 🚀 Starting Full AWS Deployment...
    call DEPLOY_TO_AWS_NOW.bat
) else if "%choice%"=="3" (
    echo.
    echo 📊 Checking AWS Status...
    call CHECK_AWS_STATUS.bat
) else (
    echo Invalid choice. Please run this script again.
)

echo.
echo 🎉 AWS deployment process initiated!
echo.
echo 📊 Monitor your deployment:
echo • AWS Console: https://console.aws.amazon.com/
echo • EC2 Instances: https://console.aws.amazon.com/ec2/
echo • CloudWatch: https://console.aws.amazon.com/cloudwatch/
echo.

pause