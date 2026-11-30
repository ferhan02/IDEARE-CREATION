@echo off
setlocal
cd /d "%~dp0"
if not exist "index.php" (echo Extract both audit files into the IDEARE website root first.& pause & exit /b 1)
set "PHP=C:\xampp\php\php.exe"
if not exist "%PHP%" set "PHP=php"
"%PHP%" -v >nul 2>&1
if errorlevel 1 (echo PHP not found. Check XAMPP installation.& pause & exit /b 1)
echo Start Apache and MySQL in XAMPP before running the HTTP checks.
"%PHP%" IDEARE_Audit.php
pause
