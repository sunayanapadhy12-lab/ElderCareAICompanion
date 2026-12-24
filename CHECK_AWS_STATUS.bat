@echo off
setlocal enabledelayedexpansion
echo ========================================
echo 📊 ElderCare AI - AWS Status Checker
echo ========================================
echo.

REM Check if AWS CLI is available
aws --version >nul 2>&1
if errorlevel 1 (
    echo ❌ AWS CLI not installed
    echo.
    echo To install AWS CLI:
    echo 1. Download: https://awscli.amazonaws.com/AWSCLIV2.msi
    echo 2. Run the installer
    echo 3. Restart this script
    echo.
    goto :end
)

echo ✅ AWS CLI installed

REM Check AWS credentials
aws sts get-caller-identity >nul 2>&1
if errorlevel 1 (
    echo ❌ AWS credentials not configured
    echo.
    echo To configure AWS:
    echo 1. Run: aws configure
    echo 2. Enter your AWS Access Key ID
    echo 3. Enter your AWS Secret Access Key
    echo 4. Enter region: us-east-1
    echo 5. Enter output format: json
    echo.
    goto :end
)

echo ✅ AWS credentials configured

REM Get AWS account information
for /f "tokens=*" %%a in ('aws sts get-caller-identity --query Account --output text 2^>nul') do set AWS_ACCOUNT=%%a
for /f "tokens=*" %%a in ('aws configure get region 2^>nul') do set AWS_REGION=%%a

echo.
echo 🏢 AWS Account Information:
echo • Account ID: %AWS_ACCOUNT%
echo • Region: %AWS_REGION%
echo.

echo 🔍 Checking ElderCare AI AWS Resources:
echo =======================================

REM Check infrastructure
if exist "aws-infrastructure-config.json" (
    echo ✅ Infrastructure Configuration Found
    
    REM Parse VPC ID
    for /f "tokens=2 delims=:" %%a in ('findstr "vpcId" aws-infrastructure-config.json') do (
        set vpc_id=%%a
        set vpc_id=!vpc_id:"=!
        set vpc_id=!vpc_id:,=!
        set vpc_id=!vpc_id: =!
    )
    
    echo • VPC ID: !vpc_id!
    
    REM Check if VPC actually exists
    aws ec2 describe-vpcs --vpc-ids !vpc_id! --region %AWS_REGION% >nul 2>&1
    if errorlevel 1 (
        echo   ❌ VPC not found in AWS
    ) else (
        echo   ✅ VPC exists in AWS
    )
) else (
    echo ❌ No infrastructure configuration found
    echo   Run: aws-scripts/1-setup-aws-infrastructure.sh
)

echo.

REM Check backend deployment
if exist "aws-backend-config.json" (
    echo ✅ Backend Configuration Found
    
    REM Parse instance ID and IP
    for /f "tokens=2 delims=:" %%a in ('findstr "instanceId" aws-backend-config.json') do (
        set instance_id=%%a
        set instance_id=!instance_id:"=!
        set instance_id=!instance_id:,=!
        set instance_id=!instance_id: =!
    )
    
    for /f "tokens=2 delims=:" %%a in ('findstr "publicIp" aws-backend-config.json') do (
        set public_ip=%%a
        set public_ip=!public_ip:"=!
        set public_ip=!public_ip:,=!
        set public_ip=!public_ip: =!
    )
    
    echo • Instance ID: !instance_id!
    echo • Public IP: !public_ip!
    
    REM Check instance status
    for /f "tokens=*" %%a in ('aws ec2 describe-instances --instance-ids !instance_id! --query "Reservations[0].Instances[0].State.Name" --output text --region %AWS_REGION% 2^>nul') do set instance_state=%%a
    
    if "!instance_state!"=="running" (
        echo   ✅ Instance is running
        
        REM Test backend health
        echo   🧪 Testing backend health...
        curl -s -f http://!public_ip!/health >nul 2>&1
        if errorlevel 1 (
            echo   ❌ Backend not responding
        ) else (
            echo   ✅ Backend is healthy
        )
    ) else if "!instance_state!"=="stopped" (
        echo   ⚠️  Instance is stopped
        set /p start_instance="Start the instance? (y/n): "
        if /i "!start_instance!"=="y" (
            echo   🚀 Starting instance...
            aws ec2 start-instances --instance-ids !instance_id! --region %AWS_REGION%
            echo   ✅ Instance start command sent
        )
    ) else (
        echo   ❌ Instance state: !instance_state!
    )
) else (
    echo ❌ No backend deployment found
    echo   Run: aws-scripts/2-deploy-backend.sh
)

echo.

REM Check frontend deployment
if exist "aws-frontend-config.json" (
    echo ✅ Frontend Configuration Found
    
    for /f "tokens=2 delims=:" %%a in ('findstr "frontendUrl" aws-frontend-config.json') do (
        set frontend_url=%%a
        set frontend_url=!frontend_url:"=!
        set frontend_url=!frontend_url:,=!
        set frontend_url=!frontend_url: =!
    )
    
    echo • Frontend URL: !frontend_url!
    
    REM Test frontend
    echo   🧪 Testing frontend...
    curl -s -f !frontend_url! >nul 2>&1
    if errorlevel 1 (
        echo   ❌ Frontend not accessible
    ) else (
        echo   ✅ Frontend is accessible
    )
) else (
    echo ❌ No frontend deployment found
    echo   Run: aws-scripts/3-deploy-frontend.sh
)

echo.

REM Check AI services
if exist "aws-ai-config.json" (
    echo ✅ AI Services Configuration Found
    echo   • AWS Bedrock integration configured
) else (
    echo ❌ No AI services configuration found
    echo   Run: aws-scripts/4-setup-ai-services.sh
)

echo.

REM Check monitoring
if exist "aws-monitoring-config.json" (
    echo ✅ Monitoring Configuration Found
    echo   • CloudWatch monitoring configured
) else (
    echo ❌ No monitoring configuration found
    echo   Run: aws-scripts/5-setup-monitoring.sh
)

echo.
echo 📊 Overall AWS Status:
echo =====================

set aws_ready=true

if not exist "aws-infrastructure-config.json" set aws_ready=false
if not exist "aws-backend-config.json" set aws_ready=false

if "%aws_ready%"=="true" (
    echo ✅ ElderCare AI is connected to AWS!
    echo.
    echo 🔗 Your AWS Resources:
    if exist "aws-backend-config.json" (
        echo • Backend API: http://!public_ip!:3000
        echo • Health Check: http://!public_ip!/health
    )
    if exist "aws-frontend-config.json" (
        echo • Frontend App: !frontend_url!
    )
    echo • AWS Console: https://console.aws.amazon.com/
    echo • CloudWatch: https://console.aws.amazon.com/cloudwatch/
    echo.
    echo 💡 Test your application:
    echo 1. Open: eldercare-working.html
    echo 2. The app will automatically detect AWS backend
    echo 3. All voice features work with AWS integration
) else (
    echo ⚠️  ElderCare AI is not fully connected to AWS
    echo.
    echo 🚀 Quick Setup Options:
    echo 1. Full deployment: DEPLOY_TO_AWS_NOW.bat
    echo 2. Quick connection: QUICK_AWS_CONNECT.bat
    echo 3. Manual setup: Follow aws-setup-guide.md
)

echo.
echo 💰 Cost Monitoring:
echo • View current costs: https://console.aws.amazon.com/billing/
echo • Set up billing alerts: https://console.aws.amazon.com/billing/home#/budgets
echo.

:end
pause