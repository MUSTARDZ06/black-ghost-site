'use strict';

// Minimal, secure preload. No Node integration exposed to remote content.
const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('blackGhostHQ', {
  appName: 'BLACK GHOST — 101-Agent HQ',
  version: '1.0.0',
});
