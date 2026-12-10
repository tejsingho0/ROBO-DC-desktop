
import { contextBridge, ipcRenderer } from 'electron';

const api = {
  openBluetoothSettings: () =>
    ipcRenderer.invoke('system:open-bluetooth-settings'),

  openWifiSettings: () =>
    ipcRenderer.invoke('system:open-wifi-settings'),

  sendCommand: (command: string) =>
    ipcRenderer.invoke('robot:send-command', command),
};

contextBridge.exposeInMainWorld('api', api);
