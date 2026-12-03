@echo off
echo ============================================
echo DMILLION EMAIL FIX - Quick Access
echo ============================================
echo.
echo Opening folder with files you need to upload...
echo.
echo FILES TO UPLOAD TO CPANEL:
echo 1. email-diagnostic.php   --^> public_html/api/
echo 2. send-email-resend.php  --^> public_html/api/
echo.
echo After upload, visit:
echo https://dmillionluxury.ca/api/email-diagnostic.php
echo.
pause
explorer "c:\Users\user\Documents\dmillion\Dmillions\public\api"
start "" "c:\Users\user\Documents\dmillion\Dmillions\EMAIL_FIX_GUIDE.md"
