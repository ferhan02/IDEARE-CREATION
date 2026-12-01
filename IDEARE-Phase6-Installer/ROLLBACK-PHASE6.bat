@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js not found. Use the Node.js installation used for Phase 5 tests.
  pause
  exit /b 1
)
echo Phase 6 rollback - stop Apache before continuing
choice /C YN /M "Phase 6 rollback - stop Apache before continuing. Continue"
if errorlevel 2 exit /b 1
if not errorlevel 1 exit /b 1
node "%~dp0phase6.mjs" rollback
set "CODE=%ERRORLEVEL%"
echo.
echo Installer exit code: %CODE%
pause
exit /b %CODE%
