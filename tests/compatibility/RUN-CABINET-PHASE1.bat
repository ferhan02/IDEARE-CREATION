@echo off
setlocal DisableDelayedExpansion
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
    echo Node.js 20 or newer is required.
    pause
    exit /b 2
)
node -e "process.exit(Number(process.versions.node.split('.')[0])>=20?0:1)"
if errorlevel 1 (
    echo Node.js 20 or newer is required.
    pause
    exit /b 2
)
set "BASE=http://localhost/IDEARE CREATION/"
set /p "BASE=Local website URL [http://localhost/IDEARE CREATION/]: "
node "%~dp0cabinet-phase1.mjs" "%BASE%"
set "RC=%ERRORLEVEL%"
echo.
echo Baseline exit code: %RC%
if "%RC%"=="0" echo Next: run RUN-BROWSER-TESTS.bat in this folder.
if not "%RC%"=="0" echo Fix or document the baseline failure before proceeding to Phase 2.
pause
exit /b %RC%
