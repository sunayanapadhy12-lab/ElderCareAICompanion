@echo off
echo ========================================
echo 🚀 ElderCare AI - AWS Deployment Script
echo ========================================
echo.

echo 📋 This script will deploy your ElderCare AI application to AWS
echo.
echo What will be deployed:
echo • Backend Node.js server to EC2
echo • Database to DocumentDB/MongoDB
echo • Frontend to S3/Amplify
echo • AI services with AWS Bedrock
echo • Monitoring with CloudWatch
echo.

echo 💰 Estimated AWS costs: $75-200/month
echo 🆓 Free tier benefits available for 12 months
echo.

set /p confirm="Do you want to proceed with AWS deployment? (y/n): "
if /i "%confirm%" neq "y" (
    echo Deployment cancelled.
    pause
    exit /b
)

echo.
echo 🔍 Step 1: Checking Prerequisites...
echo =====================================

REM Check if AWS CLI is installed
aws --version >nul 2>&1
if errorlevel 1 (
    echo ❌ AWS CLI not found!
    echo.
    echo Please install AWS CLI first:
    echo 1. Download from: https://aws.amazon.com/cli/
    echo 2. Run the installer
    echo 3. Configure with: aws configure
    echo.
    pause
    exit /b 1
)

echo ✅ AWS CLI found

REM Check AWS credentials
aws sts get-caller-identity >nul 2>&1
if errorlevel 1 (
    echo ❌ AWS credentials not configured!
    echo.
    echo Please configure AWS credentials:
    echo 1. Run: aws configure
    echo 2. Enter your Access Key ID
    echo 3. Enter your Secret Access Key
    echo 4. Enter region: us-east-1
    echo 5. Enter format: json
    echo.
    pause
    exit /b 1
)

echo ✅ AWS credentials configured

REM Check Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js not found!
    echo Please install Node.js from: https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js found

echo.
echo 🏗️ Step 2: Setting up AWS Infrastructure...
echo ==========================================

REM Convert and run infrastructure setup
powershell -Command "& {bash ./aws-scripts/0-prerequisites-check.sh}"
if errorlevel 1 (
    echo ❌ Prerequisites check failed!
    pause
    exit /b 1
)

powershell -Command "& {bash ./aws-scripts/1-setup-aws-infrastructure.sh}"
if errorlevel 1 (
    echo ❌ Infrastructure setup failed!
    pause
    exit /b 1
)

echo.
echo 🚀 Step 3: Deploying Backend...
echo ===============================

powershell -Command "& {bash ./aws-scripts/2-deploy-backend.sh}"
if errorlevel 1 (
    echo ❌ Backend deployment failed!
    pause
    exit /b 1
)

echo.
echo 🌐 Step 4: Deploying Frontend...
echo ================================

powershell -Command "& {bash ./aws-scripts/3-deploy-frontend.sh}"
if errorlevel 1 (
    echo ❌ Frontend deployment failed!
    pause
    exit /b 1
)

echo.
echo 🤖 Step 5: Setting up AI Services...
echo ===================================

powershell -Command "& {bash ./aws-scripts/4-setup-ai-services.sh}"
if errorlevel 1 (
    echo ❌ AI services setup failed!
    pause
    exit /b 1
)

echo.
echo 📊 Step 6: Setting up Monitoring...
echo ==================================

powershell -Command "& {bash ./aws-scripts/5-setup-monitoring.sh}"
if errorlevel 1 (
    echo ❌ Monitoring setup failed!
    pause
    exit /b 1
)

echo.
echo 🎉 AWS Deployment Complete!
echo ===========================

if exist "aws-deployment-summary.json" (
    echo 📋 Deployment Summary:
    type aws-deployment-summary.json
    echo.
)

echo ✅ Your ElderCare AI application is now running on AWS!
echo.
echo 🔗 Access your application:
if exist "aws-backend-config.json" (
    for /f "tokens=2 delims=:" %%a in ('findstr "backendUrl" aws-backend-config.json') do (
        set backend_url=%%a
        set backend_url=!backend_url:"=!
        set backend_url=!backend_url:,=!
        echo • Backend API: !backend_url!
    )
)

if exist "aws-frontend-config.json" (
    for /f "tokens=2 delims=:" %%a in ('findstr "frontendUrl" aws-frontend-config.json') do (
        set frontend_url=%%a
        set frontend_url=!frontend_url:"=!
        set frontend_url=!frontend_url:,=!
        echo • Frontend App: !frontend_url!
    )
)

echo.
echo 📊 Monitor your application:
echo • AWS Console: https://console.aws.amazon.com/
echo • CloudWatch Logs: https://console.aws.amazon.com/cloudwatch/
echo.
echo 💡 Next steps:
echo 1. Test your application using the URLs above
echo 2. Configure your domain name (optional)
echo 3. Set up SSL certificates (recommended)
echo 4. Configure backup and monitoring alerts
echo.

pause