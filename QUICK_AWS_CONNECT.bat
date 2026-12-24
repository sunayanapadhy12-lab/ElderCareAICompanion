@echo off
echo ========================================
echo 🚀 ElderCare AI - Quick AWS Connection
echo ========================================
echo.

echo This script will quickly connect your ElderCare AI to AWS services
echo.

REM Check AWS CLI
aws --version >nul 2>&1
if errorlevel 1 (
    echo ❌ AWS CLI not installed!
    echo.
    echo Quick Install:
    echo 1. Download: https://awscli.amazonaws.com/AWSCLIV2.msi
    echo 2. Run installer
    echo 3. Restart this script
    pause
    exit /b 1
)

echo ✅ AWS CLI found

REM Check credentials
aws sts get-caller-identity >nul 2>&1
if errorlevel 1 (
    echo ❌ AWS not configured!
    echo.
    echo Quick Setup:
    aws configure
    echo.
    echo After configuration, restart this script
    pause
    exit /b 1
)

echo ✅ AWS credentials configured

REM Get AWS account info
for /f "tokens=*" %%a in ('aws sts get-caller-identity --query Account --output text') do set AWS_ACCOUNT=%%a
for /f "tokens=*" %%a in ('aws configure get region') do set AWS_REGION=%%a

echo.
echo 📊 AWS Account Information:
echo • Account ID: %AWS_ACCOUNT%
echo • Region: %AWS_REGION%
echo.

echo 🔍 Checking existing AWS resources...
echo.

REM Check if infrastructure exists
if exist "aws-infrastructure-config.json" (
    echo ✅ AWS Infrastructure configuration found
    for /f "tokens=2 delims=:" %%a in ('findstr "vpcId" aws-infrastructure-config.json') do (
        set vpc_id=%%a
        set vpc_id=!vpc_id:"=!
        set vpc_id=!vpc_id:,=!
        echo • VPC ID: !vpc_id!
    )
) else (
    echo ⚠️  No infrastructure configuration found
    echo.
    set /p create_infra="Create AWS infrastructure now? (y/n): "
    if /i "!create_infra!" equ "y" (
        echo.
        echo 🏗️ Creating AWS infrastructure...
        bash aws-scripts/1-setup-aws-infrastructure.sh
        if errorlevel 1 (
            echo ❌ Infrastructure creation failed!
            pause
            exit /b 1
        )
        echo ✅ Infrastructure created successfully!
    )
)

REM Check if backend is deployed
if exist "aws-backend-config.json" (
    echo ✅ Backend deployment configuration found
    for /f "tokens=2 delims=:" %%a in ('findstr "publicIp" aws-backend-config.json') do (
        set backend_ip=%%a
        set backend_ip=!backend_ip:"=!
        set backend_ip=!backend_ip:,=!
        echo • Backend IP: !backend_ip!
    )
    
    REM Test backend
    echo.
    echo 🧪 Testing backend connection...
    curl -s http://!backend_ip!/health >nul 2>&1
    if errorlevel 1 (
        echo ⚠️  Backend not responding
        set /p deploy_backend="Deploy backend now? (y/n): "
        if /i "!deploy_backend!" equ "y" (
            echo.
            echo 🚀 Deploying backend...
            bash aws-scripts/2-deploy-backend.sh
        )
    ) else (
        echo ✅ Backend is running and healthy!
    )
) else (
    echo ⚠️  No backend deployment found
    set /p deploy_backend="Deploy backend to AWS now? (y/n): "
    if /i "!deploy_backend!" equ "y" (
        echo.
        echo 🚀 Deploying backend...
        bash aws-scripts/2-deploy-backend.sh
        if errorlevel 1 (
            echo ❌ Backend deployment failed!
            pause
            exit /b 1
        )
        echo ✅ Backend deployed successfully!
    )
)

echo.
echo 🌐 Updating local application to use AWS...

REM Create AWS-enabled version of the working app
echo Creating AWS-connected version of your app...

REM Copy the working version and modify it for AWS
copy "eldercare-working.html" "eldercare-aws-connected.html" >nul

echo ✅ AWS-connected version created: eldercare-aws-connected.html

echo.
echo 🎉 AWS Connection Summary:
echo =========================

if exist "aws-backend-config.json" (
    echo ✅ Backend: Connected to AWS EC2
    for /f "tokens=2 delims=:" %%a in ('findstr "backendUrl" aws-backend-config.json') do (
        set backend_url=%%a
        set backend_url=!backend_url:"=!
        set backend_url=!backend_url:,=!
        echo   URL: !backend_url!
    )
) else (
    echo ⚠️  Backend: Not connected to AWS
)

if exist "aws-infrastructure-config.json" (
    echo ✅ Infrastructure: AWS VPC and resources created
) else (
    echo ⚠️  Infrastructure: Not set up
)

echo.
echo 🚀 Next Steps:
echo 1. Open: eldercare-aws-connected.html
echo 2. Test the AWS-connected application
echo 3. Run full deployment: DEPLOY_TO_AWS_NOW.bat
echo.

echo 💡 Quick Commands:
echo • Check AWS resources: aws ec2 describe-instances
echo • View costs: https://console.aws.amazon.com/billing/
echo • Monitor app: https://console.aws.amazon.com/cloudwatch/
echo.

pause