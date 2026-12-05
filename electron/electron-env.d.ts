/// <reference types="vite-plugin-electron/electron-env" />
import type { ShopLedgerAPI } from './contracts'

declare global {
  interface Window { shopLedger: ShopLedgerAPI }
}

export {}
