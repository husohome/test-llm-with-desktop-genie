const { app, BrowserWindow, ipcMain, screen, Tray, Menu } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow;
let tray;
let serverProcess;

function startServer() {
  // Check if server is already running
  const http = require('http');
  http.get('http://localhost:3001/api/health', (res) => {
    console.log('Server already running');
  }).on('error', () => {
    // Server not running, start it
    serverProcess = spawn('node', ['server.js'], {
      cwd: __dirname,
      stdio: 'inherit'
    });

    serverProcess.on('error', (err) => {
      console.error('Failed to start server:', err);
    });
  });
}

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  
  mainWindow = new BrowserWindow({
    width: 350,
    height: 500,
    x: width - 370,
    y: height - 520,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.loadFile('renderer/index.html');
  mainWindow.setVisibleOnAllWorkspaces(true);
  
  // Keep window on top even when losing focus
  mainWindow.setAlwaysOnTop(true, 'floating');
  
  // Prevent window from being hidden when clicking elsewhere
  mainWindow.on('blur', () => {
    if (!mainWindow.isDestroyed()) {
      mainWindow.setOpacity(0.8);
    }
  });
  
  mainWindow.on('focus', () => {
    if (!mainWindow.isDestroyed()) {
      mainWindow.setOpacity(1);
    }
  });

  // Create tray icon (skip if file doesn't exist)
  try {
    const iconPath = path.join(__dirname, 'renderer/assets/genie-icon.png');
    if (require('fs').existsSync(iconPath)) {
      tray = new Tray(iconPath);
    }
  } catch (err) {
    console.log('Tray icon not found, skipping tray creation');
  }
  
  if (tray) {
    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Show Genie',
        click: () => {
          mainWindow.show();
          mainWindow.focus();
        }
      },
      {
        label: 'Hide Genie',
        click: () => mainWindow.hide()
      },
      { type: 'separator' },
      {
        label: 'Quit',
        click: () => {
          app.isQuitting = true;
          app.quit();
        }
      }
    ]);
    
    tray.setToolTip('Desktop Genie');
    tray.setContextMenu(contextMenu);
    
    tray.on('click', () => {
      if (mainWindow.isVisible()) {
        mainWindow.hide();
      } else {
        mainWindow.show();
        mainWindow.focus();
      }
    });
  }
}

// IPC handlers
ipcMain.on('minimize-genie', () => {
  mainWindow.minimize();
});

ipcMain.on('hide-genie', () => {
  mainWindow.hide();
});

ipcMain.on('drag-start', () => {
  // Enable window dragging
});

app.whenReady().then(() => {
  startServer();
  setTimeout(createWindow, 2000); // Give server time to start
});

app.on('before-quit', () => {
  if (serverProcess) {
    serverProcess.kill();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});