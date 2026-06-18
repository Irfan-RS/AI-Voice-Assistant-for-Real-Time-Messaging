@echo off
echo ========================================
echo Message Mingle Magic - Deploy Script
echo ========================================
echo.

echo Building for production...
npm run build

if %errorlevel% neq 0 (
    echo ERROR: Build failed!
    pause
    exit /b 1
)

echo.
echo Build completed successfully!
echo Production files are in the 'dist' folder
echo.
echo Deployment options:
echo 1. Upload 'dist' folder to your web server
echo 2. Deploy to Netlify: drag 'dist' folder to netlify.com
echo 3. Deploy to Vercel: import your repo to vercel.com
echo 4. Deploy to GitHub Pages: run 'npm run deploy' (if configured)
echo.

echo The 'dist' folder contains your production-ready app!
pause 