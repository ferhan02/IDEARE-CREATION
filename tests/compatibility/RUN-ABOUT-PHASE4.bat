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
  echo Installing existing compatibility test dependencies...
  call npm install --no-audit --no-fund
  if errorlevel 1 exit /b 1
)
set "BASE=http://localhost/IDEARE CREATION/"
set /p "BASE=Local website URL [http://localhost/IDEARE CREATION/]: "
node about-phase4.mjs "%BASE%"
set "RC=%ERRORLEVEL%"
echo Test runner exit code: %RC%
echo Missing browsers are reported as SKIP. Use npx playwright install firefox webkit if needed.
pause
exit /b %RC%
