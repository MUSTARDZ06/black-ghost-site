'use strict';

const { app, BrowserWindow, shell, globalShortcut, ipcMain } = require('electron');
const path = require('path');

const WIDTH = 1440;
const HEIGHT = 900;
const BG = '#050505';
const HQ_URL = process.env.BG_HQ_URL || 'https://black-ghost.vercel.app/hq';
const SENTINEL_URL = process.env.BG_SENTINEL_URL || 'https://black-ghost.vercel.app/api/sentinel';

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: WIDTH,
    height: HEIGHT,
    minWidth: 1024,
    minHeight: 640,
    backgroundColor: BG,
    title: 'BLACK GHOST — 101-Agent HQ',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
    },
  });

  mainWindow.setBackgroundColor(BG);

  // Open external links in the system browser.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });

  // Ctrl+L instant vault lock.
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.control && (input.key || '').toLowerCase() === 'l') {
      mainWindow.webContents.send('vault:lock');
      event.preventDefault();
    }
  });

  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => { mainWindow = null; });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(() => {
  ipcMain.on('open-external', (_e, url) => {
    if (typeof url === 'string' && (url.startsWith('http://') || url.startsWith('https://'))) shell.openExternal(url);
  });

  createWindow();

  // Ctrl+L global lock as well.
  globalShortcut.register('CommandOrControl+L', () => {
    if (mainWindow) mainWindow.webContents.send('vault:lock');
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('will-quit', () => globalShortcut.unregisterAll());

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
