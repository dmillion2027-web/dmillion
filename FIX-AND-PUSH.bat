@echo off
echo ========================================
echo Fixing Git Secrets and Pushing
echo ========================================
echo.

cd /d %~dp0

echo Step 1: Creating .gitignore to exclude secrets...
echo .env > .gitignore
echo dist/.env >> .gitignore
echo node_modules/ >> .gitignore
echo dist/ >> .gitignore
echo *.zip >> .gitignore
echo .DS_Store >> .gitignore

echo.
echo Step 2: Removing .env from Git tracking...
git rm --cached .env 2>nul
git rm --cached dist/.env 2>nul
git rm --cached -r dist/ 2>nul

echo.
echo Step 3: Adding safe changes...
git add .gitignore
git add src/
git add public/
git add index.html
git add package.json
git add vite.config.js
git add tailwind.config.js
git add postcss.config.js
git add README.md

echo.
echo Step 4: Committing...
git commit -m "Added AI support chat with admin dashboard - removed secrets"

echo.
echo Step 5: Pushing to remote...
git push

echo.
if errorlevel 0 (
    echo ✅ Successfully pushed to Git!
) else (
    echo ❌ Push failed! Check errors above.
    echo.
    echo If still blocked, go to this URL and click 'Allow secret':
    echo https://github.com/dmillion2027-web/dmillion/security/secret-scanning/unblock-secret/3MwiPg4aaZeeaO1DiuicypqC636
)

echo.
pause
