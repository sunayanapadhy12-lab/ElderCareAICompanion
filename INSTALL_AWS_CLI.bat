@echo off
echo ========================================
echo Installing AWS CLI for ElderCare AI
echo ========================================
echo.

echo Downloading AWS CLI installer...
powershell -Command "Invoke-WebRequest -Uri 'https://awscli.amazonaws.com/AWSCLIV2.msi' -OutFile 'AWSCLIV2.msi'"

if exist "AWSCLIV2.msi" (
    echo.
    echo Starting AWS CLI installation...
    echo This will open an installer window - please follow the prompts
    echo.
    start /wait msiexec /i AWSCLIV2.msi
    
    echo.
    echo Cleaning up...
    del AWSCLIV2.msi
    
    echo.
    echo AWS CLI installation complete!
    echo Please restart your command prompt and run: CONFIGURE_AWS.bat
) else (
    echo Download failed. Please download manually from:
    echo https://awscli.amazonaws.com/AWSCLIV2.msi
)

pause