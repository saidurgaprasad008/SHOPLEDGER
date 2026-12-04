import { contextBridge, ipcRenderer } from 'electron'

const shopLedgerAPI = {
  getAppVersion: (): Promise<string> => {
    return ipcRenderer.invoke('app:get-version')
  },
}

contextBridge.exposeInMainWorld('shopLedger', shopLedgerAPI)
