
import { app, BrowserWindow, ipcMain, shell } from 'electron';
import { join } from 'path';
import { execFile } from 'child_process';

function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1000,
    minHeight: 650,
    title: 'ROBO-DC Desktop',
    backgroundColor: '#0b1220',
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    mainWindow.loadFile(
      join(__dirname, '../renderer/index.html')
    );
  }
}

function openLinuxSettings(section: 'bluetooth' | 'wifi'): void {
  const args = section === 'bluetooth' ? ['bluetooth'] : ['wifi'];

  execFile('gnome-control-center', args, (error) => {
    if (error) {
      console.error('Could not open Linux settings:', error.message);
    }
  });
}

ipcMain.handle('system:open-bluetooth-settings', async () => {
  if (process.platform === 'win32') {
    await shell.openExternal('ms-settings:bluetooth');
  } else if (process.platform === 'darwin') {
    await shell.openExternal(
      'x-apple.systempreferences:com.apple.BluetoothSettings'
    );
  } else {
    openLinuxSettings('bluetooth');
  }
});

ipcMain.handle('system:open-wifi-settings', async () => {
  if (process.platform === 'win32') {
    await shell.openExternal('ms-settings:network-wifi');
  } else if (process.platform === 'darwin') {
    await shell.openExternal(
      'x-apple.systempreferences:com.apple.wifi-settings'
    );
  } else {
    openLinuxSettings('wifi');
  }
});

ipcMain.handle('robot:send-command', async (_event, command: string) => {
  // TODO: Connect this handler to your ESP32 Bluetooth/Wi-Fi transport.
  // For now, this confirms the command reached the Electron main process.
  console.log('[ROBO-DC command]', command);
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
