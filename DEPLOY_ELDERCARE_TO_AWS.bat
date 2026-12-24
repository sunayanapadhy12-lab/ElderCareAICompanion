@echo off
echo ========================================
echo Deploy ElderCare AI to AWS
echo ========================================
echo.

REM Check AWS CLI
aws --version >nul 2>&1
if errorlevel 1 (
    echo AWS CLI not found! Please run:
    echo 1. INSTALL_AWS_CLI.bat
    echo 2. CONFIGURE_AWS.bat
    pause
    exit /b 1
)

REM Check AWS credentials
aws sts get-caller-identity >nul 2>&1
if errorlevel 1 (
    echo AWS not configured! Please run CONFIGURE_AWS.bat
    pause
    exit /b 1
)

echo AWS CLI configured successfully!
echo.

REM Get AWS account info
for /f "tokens=*" %%a in ('aws sts get-caller-identity --query Account --output text') do set AWS_ACCOUNT=%%a
for /f "tokens=*" %%a in ('aws configure get region') do set AWS_REGION=%%a

echo AWS Account: %AWS_ACCOUNT%
echo Region: %AWS_REGION%
echo.

echo Choose deployment option:
echo 1. Quick Setup (15 minutes) - Basic infrastructure
echo 2. Full Deployment (45 minutes) - Complete production setup
echo.

set /p choice="Enter choice (1 or 2): "

if "%choice%"=="1" (
    echo.
    echo Starting Quick AWS Setup...
    echo This will create basic infrastructure and deploy your backend.
    echo.
    
    REM Run infrastructure setup
    echo Step 1: Creating AWS infrastructure...
    bash aws-scripts/1-setup-aws-infrastructure.sh
    
    if errorlevel 1 (
        echo Infrastructure setup failed!
        pause
        exit /b 1
    )
    
    echo.
    echo Step 2: Deploying backend...
    bash aws-scripts/2-deploy-backend.sh
    
    if errorlevel 1 (
        echo Backend deployment failed!
        pause
        exit /b 1
    )
    
    echo.
    echo Quick setup complete!
    
) else if "%choice%"=="2" (
    echo.
    echo Starting Full AWS Deployment...
    echo This will set up complete production infrastructure.
    echo.
    
    REM Run all deployment scripts
    echo Step 1: Infrastructure...
    bash aws-scripts/1-setup-aws-infrastructure.sh
    
    echo Step 2: Backend...
    bash aws-scripts/2-deploy-backend.sh
    
    echo Step 3: Frontend...
    bash aws-scripts/3-deploy-frontend.sh
    
    echo Step 4: AI Services...
    bash aws-scripts/4-setup-ai-services.sh
    
    echo Step 5: Monitoring...
    bash aws-scripts/5-setup-monitoring.sh
    
    echo.
    echo Full deployment complete!
    
) else (
    echo Invalid choice.
    pause
    exit /b
)

echo.
echo ========================================
echo ElderCare AI Deployment Summary
echo ========================================

if exist "aws-backend-config.json" (
    echo Backend deployed successfully!
    for /f "tokens=2 delims=:" %%a in ('findstr "publicIp" aws-backend-config.json') do (
        set backend_ip=%%a
        set backend_ip=!backend_ip:"=!
        set backend_ip=!backend_ip:,=!
        echo Backend URL: http://!backend_ip!:3000
    )
)

echo.
echo Your ElderCare AI is now running on AWS!
echo.
echo Test your application:
echo 1. Open eldercare-working.html
echo 2. The app will automatically detect AWS backend
echo 3. All voice features work with AWS integration
echo.

echo Monitor your deployment:
echo - AWS Console: https://console.aws.amazon.com/
echo - EC2 Instances: https://console.aws.amazon.com/ec2/
echo - CloudWatch: https://console.aws.amazon.com/cloudwatch/
echo.

pause