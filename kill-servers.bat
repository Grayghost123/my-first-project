@echo off
echo Killing backend server on port 3001...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3001') do taskkill /PID %%a /F 2>nul
echo Killing frontend servers on ports 517x...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :517') do taskkill /PID %%a /F 2>nul
echo Done.
pause