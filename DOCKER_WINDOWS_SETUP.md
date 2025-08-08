# 🧞 Desktop Genie - Windows 10 Docker Setup

## Prerequisites

1. **Docker Desktop for Windows**
   - Download from: https://www.docker.com/products/docker-desktop/
   - Ensure WSL 2 backend is enabled (recommended)
   - Make sure Docker is running before proceeding

2. **Git for Windows** (optional, for cloning)
   - Download from: https://git-scm.com/download/win

## Quick Start (Recommended: Web Version)

The easiest way to run Desktop Genie on Windows is using the web version:

### Option 1: Using PowerShell Script (Easiest)

1. Open PowerShell as Administrator
2. Navigate to the project directory:
   ```powershell
   cd path\to\desktop_wizard
   ```

3. Allow script execution (if needed):
   ```powershell
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   ```

4. Run the setup script:
   ```powershell
   .\run-windows.ps1
   ```

5. Choose option 1 (Web Version) when prompted

6. The genie will open in your browser at http://localhost:8080

### Option 2: Using Batch File

1. Double-click `run-windows.bat`
2. Choose option 1 (Web Version)
3. Browser will open automatically

### Option 3: Manual Docker Commands

```bash
# 1. Copy and configure .env file
copy .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY

# 2. Build and start services
docker-compose up -d genie-server genie-web

# 3. Open browser to http://localhost:8080
```

## Advanced: Desktop App with GUI (X11 Forwarding)

To run the actual Electron desktop app on Windows, you need an X11 server:

### Setup X11 Server

1. **Install VcXsrv**
   - Download from: https://sourceforge.net/projects/vcxsrv/
   - Install with default settings

2. **Configure VcXsrv**
   - Start XLaunch
   - Choose "Multiple windows"
   - Display number: 0
   - Start no client
   - **IMPORTANT**: Check "Disable access control"
   - Save configuration for future use

3. **Windows Firewall**
   - Allow VcXsrv through Windows Firewall when prompted
   - Or manually add exception for vcxsrv.exe

4. **Run Desktop App**
   ```powershell
   # Set display variable
   $env:DISPLAY = "host.docker.internal:0.0"
   
   # Start services
   docker-compose up -d genie-server genie-app
   ```

## Configuration

### Environment Variables (.env file)

Create a `.env` file with your API key:

```env
# Required
ANTHROPIC_API_KEY=your_claude_api_key_here

# Optional
PORT=3001
```

### Ports Used

- **3001**: Backend API server
- **8080**: Web interface (browser version)

## Troubleshooting

### Issue: "Docker is not running"
**Solution**: Start Docker Desktop and wait for it to fully initialize

### Issue: "Port already in use"
**Solution**: 
```powershell
# Check what's using the port
netstat -ano | findstr :3001
netstat -ano | findstr :8080

# Stop conflicting services or change ports in docker-compose.yml
```

### Issue: "Cannot connect to API"
**Solution**:
1. Check if server is running:
   ```powershell
   docker ps
   docker logs genie-server
   ```
2. Verify .env file has correct ANTHROPIC_API_KEY
3. Test API directly:
   ```powershell
   curl http://localhost:3001/api/health
   ```

### Issue: "X11 app won't display"
**Solution**:
1. Ensure VcXsrv is running
2. Check Windows Firewall isn't blocking
3. Verify DISPLAY variable:
   ```powershell
   echo $env:DISPLAY
   # Should show: host.docker.internal:0.0
   ```

## Docker Commands Reference

```powershell
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f genie-server
docker-compose logs -f genie-web

# Restart services
docker-compose restart

# Rebuild after changes
docker-compose build --no-cache
docker-compose up -d

# Clean up everything
docker-compose down -v --remove-orphans
docker system prune -a
```

## Development Mode

For development with hot-reload:

```powershell
# Run server with nodemon
docker-compose -f docker-compose.dev.yml up

# Or run locally (requires Node.js)
npm install
npm run dev
```

## Security Notes

1. **API Key**: Never commit your actual ANTHROPIC_API_KEY to version control
2. **Firewall**: Only allow VcXsrv through firewall if using desktop app
3. **Network**: Services run on localhost only by default

## Web Interface Features

The web version includes:
- 🪄 Same magical genie personality
- 💬 Full chat functionality with Claude API
- ✨ Animated effects and particles
- 🎨 Beautiful gradient UI
- 📱 Responsive design for all screen sizes

## Support

If you encounter issues:

1. Check Docker logs: `docker-compose logs`
2. Verify .env configuration
3. Ensure ports 3001 and 8080 are free
4. For X11 issues, restart VcXsrv with correct settings

## Architecture

```
┌─────────────────────┐
│   Windows Host      │
├─────────────────────┤
│   Docker Desktop    │
├─────────────────────┤
│ ┌─────────────────┐ │
│ │  genie-server   │ │  Port 3001
│ │  (Node.js API)  │ │
│ └─────────────────┘ │
│ ┌─────────────────┐ │
│ │   genie-web     │ │  Port 8080
│ │  (Nginx + HTML) │ │
│ └─────────────────┘ │
│ ┌─────────────────┐ │
│ │   genie-app     │ │  X11 Display
│ │   (Electron)    │ │  (Optional)
│ └─────────────────┘ │
└─────────────────────┘
```

Enjoy your Desktop Genie! 🧞✨