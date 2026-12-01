@echo off
setlocal
set "PHP=C:\xampp\php\php.exe"
if not exist "%PHP%" (
  where php >nul 2>nul
  if errorlevel 1 (
    echo PHP not found. Install XAMPP or add PHP to PATH.
    pause
    exit /b 1
  )
  set "PHP=php"
)
"%PHP%" "%~dp0migrate.php" "%~1"
set "RC=%ERRORLEVEL%"
if not "%RC%"=="0" echo Migration stopped with error %RC%.
pause
exit /b %RC%
