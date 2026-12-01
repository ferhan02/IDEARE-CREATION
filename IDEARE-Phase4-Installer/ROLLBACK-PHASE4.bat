@echo off
call "%~dp0RUN-PHASE4.bat" rollback
exit /b %ERRORLEVEL%
