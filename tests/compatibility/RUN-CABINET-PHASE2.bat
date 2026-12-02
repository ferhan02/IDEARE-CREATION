@echo off
setlocal DisableDelayedExpansion
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 20 or newer is required.
  pause
  exit /b 1
)
if not exist "node_modules\playwright\package.json" (
  call npm install --no-audit --no-fund
  if errorlevel 1 goto failed
)
node -e "const fs=require('fs');const {firefox}=require('playwright');process.exit(fs.existsSync(firefox.executablePath())?0:1)"
if errorlevel 1 (
  call npx playwright install firefox
  if errorlevel 1 goto failed
)
set "BASE=http://localhost/IDEARE CREATION/"
set /p "BASE=Local website URL [http://localhost/IDEARE CREATION/]: "
node cabinet-phase2.mjs "%BASE%"
set "RC=%ERRORLEVEL%"
echo Phase 2 test exit code: %RC%
pause
exit /b %RC%
:failed
echo Test setup failed.
pause
exit /b 1
