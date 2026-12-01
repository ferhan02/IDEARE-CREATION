@echo off
setlocal
title IDEARE Phase 6.1 CSS selector cleanup
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js not found. Install Node.js or use the same environment as the compatibility tests.
  pause
  exit /b 1
)
node "%~dp0prune.cjs" audit "%~dp0.."
set "RC=%ERRORLEVEL%"
if not "%RC%"=="0" echo Operation failed. Read the message above.
pause
exit /b %RC%
