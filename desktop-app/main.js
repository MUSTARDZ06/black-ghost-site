'use strict';

const { app, BrowserWindow, shell } = require('electron');
const path = require('path');

// Live protected Founders Command Center.
// NOTE: `https://vercel.app` is Vercel's own site, not BLACK GHOST.
// Override with BG_HQ_URL if needed.
const HQ_URL = process.env.BG_HQ_URL || 'https://black-ghost.vercel.app/hq';

const WIDTH = 1440;
const HEIGHT = 900;
const BG = '#050505';

let mainWindow = null;
let triedOfflineFallback = false;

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

  // Sleek dark title bar.
  mainWindow.setBackgroundColor(BG);

  // Open external links in the system browser; keep our own HQ inside the app.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  const showOffline = () => {
    if (triedOfflineFallback) return;
    triedOfflineFallback = true;
    const fallback = path.join(__dirname, 'fallback.html');
    mainWindow.webContents
      .executeJavaScript(`window.__BG_TARGET__=${JSON.stringify(HQ_URL)};`, true)
      .catch(() => {});
    mainWindow.loadFile(fallback).catch(() => {});
  };

  mainWindow.webContents.on('did-fail-load', (_event, _code, _desc, validatedURL, isMainFrame) => {
    if (!isMainFrame) return;
    if (validatedURL && validatedURL.startsWith('file://')) return; // don't loop on fallback
    showOffline();
  });

  mainWindow.webContents.on('did-finish-load', () => {
    // Reset flag if we successfully loaded the live HQ again.
    if (mainWindow.webContents.getURL().startsWith(HQ_URL)) triedOfflineFallback = false;
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.loadURL(HQ_URL).catch(() => showOffline());
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// Retry logic on network restore.
app.whenReady().then(() => {
  const { net } = require('electron');
  setInterval(() => {
    if (!mainWindow) return;
    const url = mainWindow.webContents.getURL();
    if (url.startsWith('file://') && net.isOnline()) {
      triedOfflineFallback = false;
      mainWindow.loadURL(HQ_URL).catch(() => showOffline());
    }
  }, 5000);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
