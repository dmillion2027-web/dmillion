@echo off
echo ========================================
echo Building and Zipping Dmillions Project
echo ========================================
echo.

cd /d %~dp0

echo Step 1: Deleting old dist folder...
rmdir /s /q dist 2>nul
timeout /t 2 /nobreak >nul

echo Step 2: Running npm build...
call npm run build
if errorlevel 1 (
    echo.
    echo ❌ Build failed! Check errors above.
    pause
    exit /b 1
)

echo.
echo Step 3: Creating zip file...
if exist "dist-READY-FOR-CPANEL.zip" del /f /q "dist-READY-FOR-CPANEL.zip"

powershell -Command "Compress-Archive -Path 'dist\*' -DestinationPath 'dist-READY-FOR-CPANEL.zip' -CompressionLevel Optimal -Force"

if exist "dist-READY-FOR-CPANEL.zip" (
    echo.
    echo ✅✅✅ SUCCESS! ✅✅✅
    echo.
    echo File created: dist-READY-FOR-CPANEL.zip
    echo Size:
    dir dist-READY-FOR-CPANEL.zip | find "dist-READY-FOR-CPANEL.zip"
    echo.
    echo 📤 Now upload dist-READY-FOR-CPANEL.zip to your cPanel!
    echo.
) else (
    echo.
    echo ❌ Zip creation failed!
    echo.
)

pause
