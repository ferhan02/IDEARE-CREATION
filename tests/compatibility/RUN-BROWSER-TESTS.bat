@echo off
setlocal DisableDelayedExpansion
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Node.js 20 or newer is required.
 pause
 exit /b 1
)
set "BASE=http://localhost/IDEARE CREATION/"
set /p "BASE=Local website URL [http://localhost/IDEARE CREATION/]: "
if not exist "node_modules\playwright\package.json" (
 echo Installing test dependencies...
 call npm install --no-audit --no-fund
 if errorlevel 1 goto failed
)
rem Reuse the already-installed Firefox build. Only install if missing.
node -e "const fs=require('fs');const {firefox}=require('playwright');process.exit(fs.existsSync(firefox.executablePath())?0:1)"
if errorlevel 1 (
 echo Firefox test browser is missing. Installing...
 call npx playwright install firefox
 if errorlevel 1 goto failed
)
rem Never use CALL for a command containing the URL: percent escapes can be expanded twice.
echo Running tests for "%BASE%"
node smoke.mjs "%BASE%"
set "RC=%ERRORLEVEL%"
echo Test runner exit code: %RC%
if "%RC%"=="2" echo Check the local website URL before running again.
if not "%RC%"=="2" echo Review the new results report if generated.
pause
exit /b %RC%
:failed
echo Test setup failed.
pause
exit /b 1
