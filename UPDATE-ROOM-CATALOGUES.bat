@echo off
setlocal
cd /d "%~dp0"
echo Updating IDEARE in: %CD%
set "PHP=php"
if exist "C:\xampp\php\php.exe" set "PHP=C:\xampp\php\php.exe"
"%PHP%" "%~dp0update-room-catalogues.php" > "%~dp0ROOM-CATALOGUE-UPDATE-LOG.txt" 2>&1
set "RC=%ERRORLEVEL%"
type "%~dp0ROOM-CATALOGUE-UPDATE-LOG.txt"
echo.
echo Full log: %~dp0ROOM-CATALOGUE-UPDATE-LOG.txt
if not "%RC%"=="0" echo Update failed. See log above.
pause
exit /b %RC%
