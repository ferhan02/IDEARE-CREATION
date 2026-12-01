@echo off
setlocal
title IDEARE Phase 6.1 CSS selector cleanup
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js not found. Install Node.js or use the same environment as the compatibility tests.
  pause
  exit /b 1
)
echo Stop Apache in XAMPP first. This restores the last active Phase 6.1 backup.
choice /C YN /M "Restore original CSS files"
if errorlevel 2 exit /b 0
node "%~dp0prune.cjs" rollback "%~dp0.."
set "RC=%ERRORLEVEL%"
if not "%RC%"=="0" echo Operation failed. Read the message above.
pause
exit /b %RC%
