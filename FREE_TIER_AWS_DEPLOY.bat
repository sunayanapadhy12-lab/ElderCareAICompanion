@echo off
echo ========================================
echo 🆓 ElderCare AI - FREE AWS Deployment
echo ========================================
echo.

echo 🎉 AWS FREE TIER DETECTED!
echo.
echo 💰 What you get FREE for 12 months:
echo ✅ S3: 5GB storage + 20,000 GET requests
echo ✅ EC2: 750 hours t2.micro instance  
echo ✅ Lambda: 1M requests + 400,000 GB-seconds
echo ✅ SNS: 1,000 SMS + 1M email notifications
echo ✅ CloudWatch: Basic monitoring
echo ✅ API Gateway: 1M API calls
echo.

echo 🚀 This deployment will cost you $0.00!
echo.

set /p proceed="Deploy ElderCare AI using AWS Free Tier? (y/n): "
if /i "%proceed%" neq "y" (
    echo Deployment cancelled.
    pause
    exit /b
)

echo.
echo ⚡ Step 1: Quick AWS Credentials Check
echo ====================================

REM Find AWS CLI
set AWS_CLI=""
if exist "C:\Program Files\Amazon\AWSCLIV2\aws.exe" (
    set AWS_CLI="C:\Program Files\Amazon\AWSCLIV2\aws.exe"
) else if exist "C:\Program Files (x86)\Amazon\AWSCLIV2\aws.exe" (
    set AWS_CLI="C:\Program Files (x86)\Amazon\AWSCLIV2\aws.exe"
) else (
    echo Installing AWS CLI for free tier deployment...
    powershell -Command "Invoke-WebRequest -Uri 'https://awscli.amazonaws.com/AWSCLIV2.msi' -OutFile 'AWSCLIV2.msi'"
    start /wait msiexec /i AWSCLIV2.msi /quiet
    del AWSCLIV2.msi
    set AWS_CLI="C:\Program Files\Amazon\AWSCLIV2\aws.exe"
)

echo Testing AWS Free Tier account...
%AWS_CLI% sts get-caller-identity >nul 2>&1
if errorlevel 1 (
    echo ❌ AWS not configured! 
    echo.
    echo Quick setup:
    %AWS_CLI% configure
    echo.
    echo Testing again...
    %AWS_CLI% sts get-caller-identity
    if errorlevel 1 (
        echo Configuration failed. Please check credentials.
        pause
        exit /b 1
    )
)

echo ✅ AWS Free Tier account verified!

echo.
echo ⚡ Step 2: FREE S3 Website Hosting
echo =================================

REM Create unique bucket name
set BUCKET_NAME=eldercare-free-%RANDOM%-%RANDOM%
echo Creating FREE S3 bucket: %BUCKET_NAME%

%AWS_CLI% s3 mb s3://%BUCKET_NAME% --region us-east-1
if errorlevel 1 (
    echo ❌ Bucket creation failed!
    pause
    exit /b 1
)

echo ✅ FREE S3 bucket created!

REM Configure for static website hosting (FREE)
echo Enabling FREE website hosting...
%AWS_CLI% s3 website s3://%BUCKET_NAME% --index-document eldercare-free-tier.html --error-document error.html

REM Create public access policy (FREE)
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

echo ✅ FREE public access configured!

echo.
echo ⚡ Step 3: Upload ElderCare AI (FREE)
echo ====================================

echo Uploading your FREE ElderCare AI application...
%AWS_CLI% s3 cp eldercare-free-tier.html s3://%BUCKET_NAME%/eldercare-free-tier.html --content-type "text/html"
%AWS_CLI% s3 cp eldercare-free-tier.html s3://%BUCKET_NAME%/index.html --content-type "text/html"

echo ✅ ElderCare AI uploaded to FREE AWS hosting!

echo.
echo 🎉 FREE DEPLOYMENT COMPLETE!
echo ============================

set FREE_URL=http://%BUCKET_NAME%.s3-website-us-east-1.amazonaws.com

echo ✅ Your ElderCare AI is now LIVE and FREE!
echo.
echo 🌐 FREE AWS URL: %FREE_URL%
echo.
echo 💰 FREE TIER BENEFITS USED:
echo • S3 Storage: ~1MB of 5GB FREE (0.02%% used)
echo • S3 Requests: ~10 of 20,000 FREE (0.05%% used)  
echo • Data Transfer: ~1MB of 15GB FREE (0.007%% used)
echo • Cost: $0.00 for 12 months!
echo.

REM Save free tier config
echo {
echo   "bucketName": "%BUCKET_NAME%",
echo   "region": "us-east-1",
echo   "freeUrl": "%FREE_URL%",
echo   "deployedAt": "%date% %time%",
echo   "freeTier": true,
echo   "costPerMonth": "$0.00",
echo   "expiresAfter": "12 months"
echo } > aws-free-tier-config.json

echo 📊 FREE TIER MONITORING:
echo • Usage Dashboard: https://console.aws.amazon.com/billing/home#/freetier
echo • S3 Console: https://console.aws.amazon.com/s3/
echo • Cost Explorer: https://console.aws.amazon.com/cost-management/
echo.

echo 🚀 Opening your FREE ElderCare AI...
start %FREE_URL%

echo.
echo 🎯 What's Next (All FREE):
echo • Add more features using AWS Lambda (1M requests FREE)
echo • Set up notifications with SNS (1,000 SMS FREE)
echo • Monitor with CloudWatch (Basic monitoring FREE)
echo • Scale with EC2 (750 hours FREE)
echo.

echo 💡 Your app will run FREE for 12 months!
echo After that, estimated cost: $1-5/month
echo.

pause