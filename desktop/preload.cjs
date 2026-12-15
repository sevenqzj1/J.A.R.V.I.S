const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('jarvisDesktop', {
  isDesktop: true,
  execute: (command) => ipcRenderer.invoke('jarvis:execute', command),
  openDashboard: () => ipcRenderer.invoke('jarvis:open-dashboard'),
  getAutostart: () => ipcRenderer.invoke('jarvis:get-autostart'),
  setAutostart: (enabled) => ipcRenderer.invoke('jarvis:set-autostart', enabled),
  onStartListening: (callback) => {
    const listener = () => callback();
    ipcRenderer.on('jarvis:start-listening', listener);
    return () => ipcRenderer.removeListener('jarvis:start-listening', listener);
  },
});
