@echo off
cd /d c:\Users\user\Documents\dmillion\Dmillions
echo All | del dist\.env /F /Q 2>nul
call npm run build
if exist "dist-FINAL-LIVE-MODE.zip" del "dist-FINAL-LIVE-MODE.zip" /F /Q
powershell -NoProfile -Command "Add-Type -AssemblyName 'System.IO.Compression.FileSystem'; [System.IO.Compression.ZipFile]::CreateFromDirectory('dist', 'dist-FINAL-LIVE-MODE.zip')"
echo.
echo Done! Upload dist-FINAL-LIVE-MODE.zip to cPanel
pause
