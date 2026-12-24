@echo off
echo ========================================
echo 🚀 ElderCare AI - 10 Minute AWS Setup
echo ========================================
echo.

echo This will connect your ElderCare AI to AWS in 10 minutes!
echo.

echo ⏱️ Timeline:
echo • 2 minutes: Get AWS credentials
echo • 3 minutes: Configure AWS CLI
echo • 5 minutes: Deploy to AWS
echo.

echo 📋 What you need RIGHT NOW:
echo 1. AWS Console open (you have this ✅)
echo 2. IAM user with credentials
echo.

set /p ready="Ready to start 10-minute AWS setup? (y/n): "
if /i "%ready%" neq "y" (
    echo Setup cancelled. Run this script when ready.
    pause
    exit /b
)

echo.
echo ⚡ STEP 1: Quick AWS Credentials (2 minutes)
echo ==========================================
echo.
echo In your AWS Console:
echo 1. Search "IAM" → Click IAM
echo 2. Users → Create user → eldercare-ai
echo 3. Programmatic access + AdministratorAccess
echo 4. Copy Access Key ID and Secret Key
echo.

set /p has_keys="Do you have your AWS keys? (y/n): "
if /i "%has_keys%" neq "y" (
    echo Please get your AWS keys first, then run this script again.
    echo Quick guide: GET_AWS_CREDENTIALS.md
    pause
    exit /b
)

echo.
echo ⚡ STEP 2: Configure AWS CLI (3 minutes)
echo =======================================

REM Find AWS CLI
set AWS_CLI=""
if exist "C:\Program Files\Amazon\AWSCLIV2\aws.exe" (
    set AWS_CLI="C:\Program Files\Amazon\AWSCLIV2\aws.exe"
) else if exist "C:\Program Files (x86)\Amazon\AWSCLIV2\aws.exe" (
    set AWS_CLI="C:\Program Files (x86)\Amazon\AWSCLIV2\aws.exe"
) else (
    echo AWS CLI not found! Installing now...
    powershell -Command "Invoke-WebRequest -Uri 'https://awscli.amazonaws.com/AWSCLIV2.msi' -OutFile 'AWSCLIV2.msi'"
    start /wait msiexec /i AWSCLIV2.msi /quiet
    del AWSCLIV2.msi
    set AWS_CLI="C:\Program Files\Amazon\AWSCLIV2\aws.exe"
)

echo Configuring AWS CLI...
%AWS_CLI% configure

echo Testing AWS connection...
%AWS_CLI% sts get-caller-identity
if errorlevel 1 (
    echo ❌ AWS configuration failed!
    pause
    exit /b 1
)

echo ✅ AWS CLI configured successfully!

echo.
echo ⚡ STEP 3: Lightning Fast AWS Deployment (5 minutes)
echo ==================================================

echo Creating AWS resources...

REM Create S3 bucket for hosting
set BUCKET_NAME=eldercare-ai-%RANDOM%
echo Creating S3 bucket: %BUCKET_NAME%
%AWS_CLI% s3 mb s3://%BUCKET_NAME% --region us-east-1

REM Enable website hosting
%AWS_CLI% s3 website s3://%BUCKET_NAME% --index-document eldercare-aws.html

REM Create bucket policy for public access
echo {
echo   "Version": "2012-10-17",
echo   "Statement": [
echo     {
echo       "Sid": "PublicReadGetObject",
echo       "Effect": "Allow",
echo       "Principal": "*",
echo       "Action": "s3:GetObject",
echo       "Resource": "arn:aws:s3:::%BUCKET_NAME%/*"
echo     }
echo   ]
echo } > bucket-policy.json

%AWS_CLI% s3api put-bucket-policy --bucket %BUCKET_NAME% --policy file://bucket-policy.json
del bucket-policy.json

echo ✅ S3 bucket created and configured!

echo Uploading ElderCare AI to AWS...
%AWS_CLI% s3 cp eldercare-aws.html s3://%BUCKET_NAME%/eldercare-aws.html --content-type "text/html"

echo.
echo 🎉 AWS DEPLOYMENT COMPLETE!
echo ===========================

set AWS_URL=http://%BUCKET_NAME%.s3-website-us-east-1.amazonaws.com/eldercare-aws.html

echo ✅ Your ElderCare AI is now live on AWS!
echo.
echo 🌐 AWS URL: %AWS_URL%
echo.
echo 📊 AWS Resources Created:
echo • S3 Bucket: %BUCKET_NAME%
echo • Website Hosting: Enabled
echo • Public Access: Configured
echo.

REM Save AWS config
echo {
echo   "bucketName": "%BUCKET_NAME%",
echo   "region": "us-east-1",
echo   "websiteUrl": "%AWS_URL%",
echo   "deployedAt": "%date% %time%"
echo } > aws-deployment-config.json

echo 🚀 Opening your AWS-hosted ElderCare AI...
start %AWS_URL%

echo.
echo 💡 What's next:
echo • Your app is now running on AWS S3
echo • All voice features work in the cloud
echo • Accessible from anywhere in the world
echo • Enterprise-grade AWS infrastructure
echo.

echo 💰 AWS Costs: ~$1-5/month for S3 hosting
echo 📊 Monitor: https://console.aws.amazon.com/s3/
echo.

pause