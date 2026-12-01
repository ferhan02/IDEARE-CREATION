@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js not found. Use the Node.js installation used for Phase 5 tests.
  pause
  exit /b 1
)
echo Phase 6 preflight - no source changes
node "%~dp0phase6.mjs" check
set "CODE=%ERRORLEVEL%"
echo.
echo Installer exit code: %CODE%
pause
exit /b %CODE%
