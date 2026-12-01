@echo off
setlocal
title IDEARE Phase 6.1 CSS selector cleanup
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js not found. Install Node.js or use the same environment as the compatibility tests.
  pause
  exit /b 1
)
echo Review audit.txt before continuing. Stop Apache in XAMPP first.
choice /C YN /M "Apply the audited CSS selector removals"
if errorlevel 2 exit /b 0
node "%~dp0prune.cjs" apply "%~dp0.."
set "RC=%ERRORLEVEL%"
if not "%RC%"=="0" echo Operation failed. Read the message above.
pause
exit /b %RC%
