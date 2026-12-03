@echo off
setlocal DisableDelayedExpansion
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Node.js 20 or newer is required.
 pause
 exit /b 1
)
set "ROOT=C:\xampp\htdocs\IDEARE CREATION"
set /p "ROOT=Website directory [C:\xampp\htdocs\IDEARE CREATION]: "
node "%~dp0install.mjs" "%ROOT%"
set "RC=%ERRORLEVEL%"
echo Installer exit code: %RC%
pause
exit /b %RC%
