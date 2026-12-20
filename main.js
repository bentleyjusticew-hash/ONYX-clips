const { app, BrowserWindow, ipcMain, desktopCapturer, globalShortcut, shell } = require('electron');
const path = require('path');
const fs = require('fs');
let win;
function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 960, minHeight: 640,
    backgroundColor: '#09090d',
    title: 'ONYX CLIPS',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  win.loadFile('index.html');
}
app.whenReady().then(() => {
  createWindow();
  globalShortcut.register('F9', () => win?.webContents.send('clip-hotkey'));
  globalShortcut.register('F10', () => win?.webContents.send('record-hotkey'));
});
ipcMain.handle('capture:sources', async () => {
  const sources = await desktopCapturer.getSources({ types: ['screen', 'window'], thumbnailSize: { width: 320, height: 180 } });
  return sources.map(s => ({ id: s.id, name: s.name, thumbnail: s.thumbnail.toDataURL() }));
});
ipcMain.handle('clip:save', async (_e, { buffer, filename }) => {
  const dir = path.join(app.getPath('videos'), 'ONYX CLIPS');
  fs.mkdirSync(dir, { recursive: true });
  const safe = String(filename || 'clip.webm').replace(/[^a-z0-9._-]/gi, '_');
  const target = path.join(dir, safe.endsWith('.webm') ? safe : safe + '.webm');
  fs.writeFileSync(target, Buffer.from(buffer));
  return target;
});
ipcMain.handle('discord:send', async (_e, { webhook, filePath }) => {
  if (!/^https:\/\/discord\.com\/api\/webhooks\//.test(webhook)) throw new Error('Enter a valid Discord webhook URL.');
  const { request } = require('https');
  const boundary = '----Onyx' + Date.now();
  const file = fs.readFileSync(filePath);
  const body = Buffer.concat([
    Buffer.from('--' + boundary + '\r\nContent-Disposition: form-data; name="content"\r\n\r\nNew clip from ONYX CLIPS\r\n'),
    Buffer.from('--' + boundary + '\r\nContent-Disposition: form-data; name="files[0]"; filename="clip.webm"\r\nContent-Type: video/webm\r\n\r\n'),
    file, Buffer.from('\r\n--' + boundary + '--\r\n')
  ]);
  return new Promise((resolve, reject) => {
    const u = new URL(webhook);
    const req = request({ hostname: u.hostname, path: u.pathname + u.search, method: 'POST', headers: { 'Content-Type': 'multipart/form-data; boundary=' + boundary, 'Content-Length': body.length } }, res => {
      res.resume(); res.on('end', () => res.statusCode >= 200 && res.statusCode < 300 ? resolve(true) : reject(new Error('Discord returned HTTP ' + res.statusCode)));
    });
    req.on('error', reject); req.write(body); req.end();
  });
});
ipcMain.handle('shell:open', (_e, p) => shell.openPath(p));
app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });