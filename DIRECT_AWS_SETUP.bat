@echo off
echo ========================================
echo ElderCare AI - Direct AWS Setup
echo ========================================
echo.

echo Checking for AWS CLI in common locations...

REM Check common AWS CLI installation paths
set AWS_CLI_PATH=""
if exist "C:\Program Files\Amazon\AWSCLIV2\aws.exe" (
    set AWS_CLI_PATH="C:\Program Files\Amazon\AWSCLIV2\aws.exe"
    echo Found AWS CLI at: %AWS_CLI_PATH%
) else if exist "C:\Program Files (x86)\Amazon\AWSCLIV2\aws.exe" (
    set AWS_CLI_PATH="C:\Program Files (x86)\Amazon\AWSCLIV2\aws.exe"
    echo Found AWS CLI at: %AWS_CLI_PATH%
) else (
    echo AWS CLI not found in standard locations.
    echo.
    echo Please install AWS CLI:
    echo 1. Download: https://awscli.amazonaws.com/AWSCLIV2.msi
    echo 2. Run the installer
    echo 3. Restart your computer
    echo 4. Run this script again
    pause
    exit /b 1
)

echo.
echo Testing AWS CLI...
%AWS_CLI_PATH% --version
if errorlevel 1 (
    echo AWS CLI test failed.
    pause
    exit /b 1
)

echo.
echo AWS CLI working! Checking configuration...
%AWS_CLI_PATH% sts get-caller-identity >nul 2>&1
if errorlevel 1 (
    echo.
    echo AWS not configured. Let's set it up now.
    echo.
    echo You need:
    echo 1. Access Key ID (from AWS Console → IAM → Users)
    echo 2. Secret Access Key (from AWS Console → IAM → Users)
    echo 3. Region: us-east-1
    echo 4. Output format: json
    echo.
    
    set /p has_creds="Do you have your AWS credentials ready? (y/n): "
    if /i "%has_creds%" neq "y" (
        echo.
        echo Please get your AWS credentials:
        echo 1. Go to AWS Console → IAM → Users
        echo 2. Create user: eldercare-deployment
        echo 3. Attach policy: AdministratorAccess
        echo 4. Copy Access Key ID and Secret Access Key
        echo 5. Run this script again
        pause
        exit /b
    )
    
    echo.
    echo Configuring AWS CLI...
    %AWS_CLI_PATH% configure
    
    echo.
    echo Testing configuration...
    %AWS_CLI_PATH% sts get-caller-identity
    if errorlevel 1 (
        echo Configuration failed. Please check your credentials.
        pause
        exit /b 1
    )
    
    echo.
    echo AWS configured successfully!
) else (
    echo AWS already configured!
    %AWS_CLI_PATH% sts get-caller-identity
)

echo.
echo ========================================
echo Ready to Deploy ElderCare AI to AWS!
echo ========================================
echo.

REM Get AWS account info
for /f "tokens=*" %%a in ('%AWS_CLI_PATH% sts get-caller-identity --query Account --output text') do set AWS_ACCOUNT=%%a
for /f "tokens=*" %%a in ('%AWS_CLI_PATH% configure get region') do set AWS_REGION=%%a

echo AWS Account: %AWS_ACCOUNT%
echo Region: %AWS_REGION%
echo.

echo Choose deployment option:
echo 1. Quick Setup (15 minutes) - Basic infrastructure + backend
echo 2. Full Deployment (45 minutes) - Complete production setup
echo.

set /p choice="Enter your choice (1 or 2): "

if "%choice%"=="1" (
    echo.
    echo ========================================
    echo Starting Quick AWS Deployment...
    echo ========================================
    echo.
    
    echo Step 1: Creating AWS infrastructure...
    echo This creates VPC, subnets, security groups...
    powershell -Command "bash aws-scripts/1-setup-aws-infrastructure.sh"
    
    if errorlevel 1 (
        echo Infrastructure setup failed!
        pause
        exit /b 1
    )
    
    echo.
    echo Step 2: Deploying backend to EC2...
    echo This deploys your Node.js backend...
    powershell -Command "bash aws-scripts/2-deploy-backend.sh"
    
    if errorlevel 1 (
        echo Backend deployment failed!
        pause
        exit /b 1
    )
    
    echo.
    echo ========================================
    echo Quick Deployment Complete!
    echo ========================================
    
) else if "%choice%"=="2" (
    echo.
    echo ========================================
    echo Starting Full AWS Deployment...
    echo This will take 30-45 minutes...
    echo ========================================
    echo.
    
    echo Step 1/5: Infrastructure...
    powershell -Command "bash aws-scripts/1-setup-aws-infrastructure.sh"
    
    echo Step 2/5: Backend...
    powershell -Command "bash aws-scripts/2-deploy-backend.sh"
    
    echo Step 3/5: Frontend...
    powershell -Command "bash aws-scripts/3-deploy-frontend.sh"
    
    echo Step 4/5: AI Services...
    powershell -Command "bash aws-scripts/4-setup-ai-services.sh"
    
    echo Step 5/5: Monitoring...
    powershell -Command "bash aws-scripts/5-setup-monitoring.sh"
    
    echo.
    echo ========================================
    echo Full Deployment Complete!
    echo ========================================
    
) else (
    echo Invalid choice. Please run the script again.
    pause
    exit /b
)

echo.
echo 🎉 Your ElderCare AI is now running on AWS!
echo.

if exist "aws-backend-config.json" (
    echo 📊 Backend Information:
    type aws-backend-config.json
    echo.
    
    REM Extract backend URL for easy access
    for /f "tokens=2 delims=:" %%a in ('findstr "backendUrl" aws-backend-config.json') do (
        set backend_url=%%a
        set backend_url=!backend_url:"=!
        set backend_url=!backend_url:,=!
        echo 🌐 Your Backend URL: !backend_url!
    )
)

echo.
echo 🚀 Next Steps:
echo 1. Open eldercare-working.html to test your app
echo 2. The app will automatically connect to AWS
echo 3. All voice features work with AWS backend
echo.

echo 📊 AWS Console Links:
echo - Main Console: https://console.aws.amazon.com/
echo - EC2 Instances: https://console.aws.amazon.com/ec2/
echo - CloudWatch Monitoring: https://console.aws.amazon.com/cloudwatch/
echo.

echo 💰 Monitor Costs:
echo - Billing Dashboard: https://console.aws.amazon.com/billing/
echo.

pause