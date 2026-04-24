@echo off
echo ========================================
echo  SERVER STATUS CHECK
echo ========================================
echo.

echo Checking Backend Server (Port 3001)...
netstat -ano | findstr :3001 >nul 2>&1
if %errorlevel% equ 0 (
    echo [RUNNING] Backend server is active
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3001') do echo          Process ID: %%a
) else (
    echo [STOPPED] Backend server not running
)

echo.
echo Checking Frontend Server (Port 517x)...
netstat -ano | findstr :517 >nul 2>&1
if %errorlevel% equ 0 (
    echo [RUNNING] Frontend server is active
    for /f "tokens=2,5" %%a in ('netstat -ano ^| findstr :517') do echo          Port: %%a
) else (
    echo [STOPPED] Frontend server not running
)

echo.
echo ========================================
echo  RECOMMENDED ACTIONS
echo ========================================
netstat -ano | findstr :3001 >nul 2>&1
if %errorlevel% equ 0 (
    netstat -ano | findstr :517 >nul 2>&1
    if %errorlevel% equ 0 (
        echo Both servers are running. You're good to go!
        echo Frontend: http://localhost:5173 (or next available)
        echo Backend:  http://localhost:3001
    ) else (
        echo Backend running, frontend stopped.
        echo Run: npm run dev
    )
) else (
    netstat -ano | findstr :517 >nul 2>&1
    if %errorlevel% equ 0 (
        echo Frontend running, backend stopped.
        echo Run: npm run dev:backend
    ) else (
        echo No servers running.
        echo Run: npm run start:safe
    )
)

echo.
pause