@echo off
cd /d c:\Users\user\Documents\dmillion\Dmillions

REM Delete old zip
if exist dist.zip del /f /q dist.zip

REM Create new zip
tar -cf dist.zip dist

echo Zip created successfully
pause
