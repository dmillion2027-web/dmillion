@echo off
echo ========================================
echo Pushing to Git
echo ========================================
echo.

cd /d %~dp0

echo Adding all changes...
git add .

echo.
echo Committing changes...
git commit -m "Updated AI support chat with admin takeover, responsive design, and conversation persistence"

echo.
echo Pushing to remote...
git push

echo.
if errorlevel 0 (
    echo ✅ Successfully pushed to Git!
) else (
    echo ❌ Push failed! Check errors above.
)

echo.
pause
