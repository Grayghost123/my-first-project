@echo off
echo Checking port 3001 (Backend)...
netstat -ano | findstr :3001
echo.
echo Checking ports 517x (Frontend)...
netstat -ano | findstr :517
echo.
echo Done.