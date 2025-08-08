@echo off
echo ========================================
echo Desktop Genie - Docker Setup for Windows
echo ========================================
echo.

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker is not running!
    echo Please start Docker Desktop first.
    pause
    exit /b 1
)

REM Check if .env file exists
if not exist .env (
    echo Creating .env file from template...
    copy .env.example .env
    echo.
    echo IMPORTANT: Please edit .env file and add your ANTHROPIC_API_KEY
    echo Opening .env file in notepad...
    notepad .env
    pause
)

echo.
echo Choose how to run Desktop Genie:
echo.
echo 1. Web Version (Recommended for Windows - runs in browser)
echo 2. Server Only (API backend only)
echo 3. Full Desktop App (Requires X11 server like VcXsrv)
echo 4. Stop all services
echo.
set /p choice="Enter your choice (1-4): "

if "%choice%"=="1" (
    echo.
    echo Starting Web Version...
    docker-compose up -d genie-server genie-web
    echo.
    echo ========================================
    echo Genie is starting up...
    echo.
    echo Access the web version at: http://localhost:8080
    echo API server running at: http://localhost:3001
    echo ========================================
    timeout /t 5
    start http://localhost:8080
) else if "%choice%"=="2" (
    echo.
    echo Starting Server Only...
    docker-compose up -d genie-server
    echo.
    echo ========================================
    echo API server is running at: http://localhost:3001
    echo Test it with: curl http://localhost:3001/api/health
    echo ========================================
) else if "%choice%"=="3" (
    echo.
    echo Starting Full Desktop App...
    echo.
    echo IMPORTANT: You need an X11 server running on Windows!
    echo Recommended: Install VcXsrv from https://sourceforge.net/projects/vcxsrv/
    echo.
    echo Make sure to:
    echo 1. Start VcXsrv with "Disable access control" checked
    echo 2. Allow it through Windows Firewall
    echo.
    pause
    
    REM Set DISPLAY variable for X11 forwarding
    set DISPLAY=host.docker.internal:0.0
    
    docker-compose up -d genie-server genie-app
    echo.
    echo ========================================
    echo Desktop app is starting...
    echo Make sure your X11 server is running!
    echo ========================================
) else if "%choice%"=="4" (
    echo.
    echo Stopping all services...
    docker-compose down
    echo Services stopped.
) else (
    echo Invalid choice!
)

echo.
pause