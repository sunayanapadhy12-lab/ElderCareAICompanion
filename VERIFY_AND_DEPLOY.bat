@echo off
echo ========================================
echo ElderCare AI - Verify and Deploy
echo ========================================
echo.

echo Checking AWS CLI installation...
aws --version
if errorlevel 1 (
    echo.
    echo AWS CLI not found in PATH.
    echo Please:
    echo 1. Close this command prompt
    echo 2. Open a NEW command prompt
    echo 3. Run this script again
    echo.
    pause
    exit /b 1
)

echo.
echo AWS CLI found! Checking configuration...
aws sts get-caller-identity >nul 2>&1
if errorlevel 1 (
    echo.
    echo AWS not configured yet.
    echo.
    echo Do you have your AWS credentials? 
    echo - Access Key ID
    echo - Secret Access Key
    echo.
    set /p has_creds="Do you have your credentials? (y/n): "
    if /i "%has_creds%"=="y" (
        echo.
        echo Configuring AWS CLI...
        aws configure
        echo.
        echo Testing configuration...
        aws sts get-caller-identity
        if errorlevel 1 (
            echo Configuration failed. Please check your credentials.
            pause
            exit /b 1
        )
        echo.
        echo AWS configured successfully!
    ) else (
        echo.
        echo Please get your AWS credentials first:
        echo 1. Go to AWS Console → IAM → Users
        echo 2. Create user: eldercare-deployment  
        echo 3. Attach policy: AdministratorAccess
        echo 4. Copy Access Key ID and Secret Access Key
        echo 5. Run this script again
        pause
        exit /b
    )
) else (
    echo AWS already configured!
    aws sts get-caller-identity
)

echo.
echo ========================================
echo Ready to Deploy ElderCare AI to AWS!
echo ========================================
echo.

echo Choose deployment option:
echo 1. Quick Setup (15 minutes) - Basic AWS infrastructure
echo 2. Full Deployment (45 minutes) - Complete production setup
echo.

set /p choice="Enter your choice (1 or 2): "

if "%choice%"=="1" (
    echo.
    echo Starting Quick AWS Deployment...
    echo.
    
    echo Creating AWS infrastructure...
    bash aws-scripts/1-setup-aws-infrastructure.sh
    
    if errorlevel 1 (
        echo Infrastructure setup failed!
        pause
        exit /b 1
    )
    
    echo.
    echo Deploying backend to EC2...
    bash aws-scripts/2-deploy-backend.sh
    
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
    echo Starting Full AWS Deployment...
    echo This will take 30-45 minutes...
    echo.
    
    echo Step 1/5: Infrastructure...
    bash aws-scripts/1-setup-aws-infrastructure.sh
    
    echo Step 2/5: Backend...
    bash aws-scripts/2-deploy-backend.sh
    
    echo Step 3/5: Frontend...
    bash aws-scripts/3-deploy-frontend.sh
    
    echo Step 4/5: AI Services...
    bash aws-scripts/4-setup-ai-services.sh
    
    echo Step 5/5: Monitoring...
    bash aws-scripts/5-setup-monitoring.sh
    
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
echo Your ElderCare AI is now running on AWS!
echo.

if exist "aws-backend-config.json" (
    echo Backend Information:
    type aws-backend-config.json
    echo.
)

echo Next steps:
echo 1. Open eldercare-working.html to test your app
echo 2. The app will automatically connect to AWS
echo 3. All voice features work with AWS backend
echo.

echo AWS Console Links:
echo - Main Console: https://console.aws.amazon.com/
echo - EC2 Instances: https://console.aws.amazon.com/ec2/
echo - CloudWatch Monitoring: https://console.aws.amazon.com/cloudwatch/
echo.

pause