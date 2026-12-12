
import { contextBridge, ipcRenderer } from 'electron'

const api = {
  connectWifi: (address: string) =>
    ipcRenderer.invoke('robot:connect', address),

  sendWifiCommand: (command: string) =>
    ipcRenderer.invoke('robot:send-command', command),

  getStatus: () =>
    ipcRenderer.invoke('robot:get-status'),

  getWifiStatus: () =>
    ipcRenderer.invoke('system:get-wifi-status'),

  openWifiSettings: () =>
    ipcRenderer.invoke('system:open-wifi-settings'),

  disconnectWifi: () =>
    ipcRenderer.invoke('robot:disconnect'),
}

contextBridge.exposeInMainWorld('api', api)
