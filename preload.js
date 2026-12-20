const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('onyx', {
  sources: () => ipcRenderer.invoke('capture:sources'),
  saveClip: (data) => ipcRenderer.invoke('clip:save', data),
  sendDiscord: (data) => ipcRenderer.invoke('discord:send', data),
  openPath: (p) => ipcRenderer.invoke('shell:open', p),
  onClipHotkey: (fn) => ipcRenderer.on('clip-hotkey', fn),
  onRecordHotkey: (fn) => ipcRenderer.on('record-hotkey', fn)
});