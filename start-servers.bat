@echo off
echo Checking for running servers...
netstat -ano | findstr :3001 >nul 2>&1
if %errorlevel% equ 0 (
    echo Backend server already running on port 3001
    echo Run kill-servers.bat first if you want to restart
    pause
    exit /b 1
)

netstat -ano | findstr :517 >nul 2>&1
if %errorlevel% equ 0 (
    echo Frontend server already running on port 517x
    echo Run kill-servers.bat first if you want to restart
    pause
    exit /b 1
)

echo Starting servers...
start cmd /k "npm run dev"
echo Servers starting...
pause
