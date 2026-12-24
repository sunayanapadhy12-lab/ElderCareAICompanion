@echo off
echo ========================================
echo Configure AWS for ElderCare AI
echo ========================================
echo.

REM Check if AWS CLI is installed
aws --version >nul 2>&1
if errorlevel 1 (
    echo AWS CLI not found! Please run INSTALL_AWS_CLI.bat first
    pause
    exit /b 1
)

echo AWS CLI found! Version:
aws --version
echo.

echo Now we need to configure your AWS credentials.
echo.
echo You need these from your AWS Console:
echo 1. Access Key ID
echo 2. Secret Access Key  
echo 3. Region (recommend: us-east-1)
echo 4. Output format (recommend: json)
echo.

echo To get credentials from AWS Console:
echo 1. Go to IAM service
echo 2. Click Users, then Create user
echo 3. Username: eldercare-deployment
echo 4. Check "Programmatic access"
echo 5. Attach policy: AdministratorAccess
echo 6. Copy the Access Key ID and Secret Access Key
echo.

set /p ready="Do you have your AWS credentials ready? (y/n): "
if /i "%ready%" neq "y" (
    echo Please get your credentials first, then run this script again.
    pause
    exit /b
)

echo.
echo Configuring AWS CLI...
aws configure

echo.
echo Testing AWS connection...
aws sts get-caller-identity

if errorlevel 1 (
    echo Configuration failed. Please check your credentials.
    pause
    exit /b 1
)

echo.
echo SUCCESS! AWS is now configured.
echo.
echo Next step: Run DEPLOY_ELDERCARE_TO_AWS.bat
pause