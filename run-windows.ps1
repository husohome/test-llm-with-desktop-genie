# PowerShell script for Windows users
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Desktop Genie - Docker Setup for Windows" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Docker is running
try {
    docker info | Out-Null
} catch {
    Write-Host "ERROR: Docker is not running!" -ForegroundColor Red
    Write-Host "Please start Docker Desktop first." -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

# Check if .env file exists
if (!(Test-Path .env)) {
    Write-Host "Creating .env file from template..." -ForegroundColor Yellow
    Copy-Item .env.example .env
    Write-Host ""
    Write-Host "IMPORTANT: Please edit .env file and add your ANTHROPIC_API_KEY" -ForegroundColor Yellow
    Write-Host "Opening .env file..." -ForegroundColor Yellow
    Start-Process notepad .env -Wait
}

Write-Host ""
Write-Host "Choose how to run Desktop Genie:" -ForegroundColor Green
Write-Host ""
Write-Host "1. Web Version (Recommended for Windows - runs in browser)" -ForegroundColor White
Write-Host "2. Server Only (API backend only)" -ForegroundColor White
Write-Host "3. Full Desktop App (Requires X11 server like VcXsrv)" -ForegroundColor White
Write-Host "4. View Logs" -ForegroundColor White
Write-Host "5. Stop all services" -ForegroundColor White
Write-Host ""
$choice = Read-Host "Enter your choice (1-5)"

switch ($choice) {
    "1" {
        Write-Host ""
        Write-Host "Starting Web Version..." -ForegroundColor Green
        docker-compose up -d genie-server genie-web
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Cyan
        Write-Host "Genie is starting up..." -ForegroundColor Green
        Write-Host ""
        Write-Host "Access the web version at: " -NoNewline
        Write-Host "http://localhost:8080" -ForegroundColor Yellow
        Write-Host "API server running at: " -NoNewline
        Write-Host "http://localhost:3001" -ForegroundColor Yellow
        Write-Host "========================================" -ForegroundColor Cyan
        Start-Sleep -Seconds 5
        Start-Process "http://localhost:8080"
    }
    "2" {
        Write-Host ""
        Write-Host "Starting Server Only..." -ForegroundColor Green
        docker-compose up -d genie-server
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Cyan
        Write-Host "API server is running at: " -NoNewline
        Write-Host "http://localhost:3001" -ForegroundColor Yellow
        Write-Host "Test it with: " -NoNewline
        Write-Host "curl http://localhost:3001/api/health" -ForegroundColor Gray
        Write-Host "========================================" -ForegroundColor Cyan
    }
    "3" {
        Write-Host ""
        Write-Host "Starting Full Desktop App..." -ForegroundColor Green
        Write-Host ""
        Write-Host "IMPORTANT: You need an X11 server running on Windows!" -ForegroundColor Red
        Write-Host "Recommended: Install VcXsrv from https://sourceforge.net/projects/vcxsrv/" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Make sure to:" -ForegroundColor Yellow
        Write-Host "1. Start VcXsrv with 'Disable access control' checked" -ForegroundColor White
        Write-Host "2. Allow it through Windows Firewall" -ForegroundColor White
        Write-Host ""
        Read-Host "Press Enter when X11 server is ready"
        
        # Set DISPLAY variable for X11 forwarding
        $env:DISPLAY = "host.docker.internal:0.0"
        
        docker-compose up -d genie-server genie-app
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Cyan
        Write-Host "Desktop app is starting..." -ForegroundColor Green
        Write-Host "Make sure your X11 server is running!" -ForegroundColor Yellow
        Write-Host "========================================" -ForegroundColor Cyan
    }
    "4" {
        Write-Host ""
        Write-Host "Showing logs (Ctrl+C to exit)..." -ForegroundColor Green
        docker-compose logs -f
    }
    "5" {
        Write-Host ""
        Write-Host "Stopping all services..." -ForegroundColor Yellow
        docker-compose down
        Write-Host "Services stopped." -ForegroundColor Green
    }
    default {
        Write-Host "Invalid choice!" -ForegroundColor Red
    }
}

Write-Host ""
Read-Host "Press Enter to exit"