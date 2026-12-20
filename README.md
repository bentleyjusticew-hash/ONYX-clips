# ONYX CLIPS
A Windows desktop capture studio built with Electron.

## Current prototype
- Capture a display or individual application window using Electron desktop capture.
- Rolling replay buffer with 15–120 second setting; F9 saves it.
- F10 toggles a full recording.
- Local WebM saves in the user's Videos/ONYX CLIPS folder.
- Dark red desktop interface and global hotkeys.

## Run (Windows CMD)
Install Node.js 20 or newer, then in this folder:
```cmd
npm install
npm start
```

## Build
```cmd
npm run build
```
Installers and portable EXE are written to `dist`.

## Discord
The initial prototype includes a webhook upload bridge. Keep webhook URLs private. OAuth-based account linking and polished clip sharing are planned. Discord deleted-message audit logs require a separately installed bot with appropriate server permissions and disclosed moderation logging; this app cannot retrieve messages deleted before logging was enabled or private DMs.

## Notes
This is an initial prototype and has not yet been tested on every Windows/GPU configuration. Screen and window capture may show protected/DRM content as black. Replay buffer behavior depends on MediaRecorder and system resources.