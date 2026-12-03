'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('blackGhostHQ', {
  appName: 'BLACK GHOST — 101-Agent HQ',
  version: '1.0.0',
  hqUrl: process.env.BG_HQ_URL || 'https://black-ghost.vercel.app/hq',
  sentinelUrl: process.env.BG_SENTINEL_URL || 'https://black-ghost.vercel.app/api/sentinel',
  openExternal: (url) => { if (typeof url === 'string') ipcRenderer.send('open-external', url); },
  onVaultLock: (cb) => {
    ipcRenderer.on('vault:lock', () => cb());
  },
});
