/// <reference types="vite-plugin-electron/electron-env" />

interface Window {
  shopLedger: {
    getAppVersion: () => Promise<string>
  }
}
