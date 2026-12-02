@echo off
setlocal DisableDelayedExpansion
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 20 or newer is required. Use the same Node.js installation as Phase 1.
  pause
  exit /b 1
)
node "%~dp0install.mjs" %*
set "RC=%ERRORLEVEL%"
echo Installer exit code: %RC%
pause
exit /b %RC%
