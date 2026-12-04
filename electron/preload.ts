import { contextBridge, ipcRenderer } from 'electron'

const shopLedgerAPI = Object.freeze({
  getAppVersion: (): Promise<string> => ipcRenderer.invoke('app:get-version'),
})

contextBridge.exposeInMainWorld('shopLedger', shopLedgerAPI)
