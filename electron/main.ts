import { app, BrowserWindow, ipcMain } from 'electron'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { ZodError } from 'zod'
import {
  closeDatabase, createCategory, createProduct, deleteCategory, deleteProduct,
  getDatabase, listCategories, listProducts, updateCategory, updateProduct,
} from './database'
import {
  categoryDeleteSchema, categoryInputSchema, categoryListSchema, categoryUpdateSchema,
  productDeleteSchema, productInputSchema, productListSchema, productUpdateSchema,
} from './validation'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const APP_ROOT = path.join(__dirname, '..')
const RENDERER_DIST = path.join(APP_ROOT, 'dist')
const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']

process.env.APP_ROOT = APP_ROOT
process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(APP_ROOT, 'public') : RENDERER_DIST

function registerHandlers(): void {
  ipcMain.handle('app:get-version', () => app.getVersion())
  ipcMain.handle('db:get-status', () => {
    const db = getDatabase()
    return { connected: db.open, location: path.join(app.getPath('userData'), 'shopledger.sqlite') }
  })
  ipcMain.handle('categories:list', (_event, raw) => listCategories(categoryListSchema.parse(raw).search))
  ipcMain.handle('categories:create', (_event, raw) => createCategory(categoryInputSchema.parse(raw)))
  ipcMain.handle('categories:update', (_event, raw) => updateCategory(categoryUpdateSchema.parse(raw)))
  ipcMain.handle('categories:delete', (_event, raw) => deleteCategory(categoryDeleteSchema.parse(raw).id))
  ipcMain.handle('products:list', (_event, raw) => listProducts(productListSchema.parse(raw)))
  ipcMain.handle('products:create', (_event, raw) => createProduct(productInputSchema.parse(raw)))
  ipcMain.handle('products:update', (_event, raw) => updateProduct(productUpdateSchema.parse(raw)))
  ipcMain.handle('products:delete', (_event, raw) => deleteProduct(productDeleteSchema.parse(raw).id))
}

function createWindow(): void {
  const window = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1100, minHeight: 700, show: false,
    backgroundColor: '#F3F4F6',
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
      contextIsolation: true, nodeIntegration: false, sandbox: true,
    },
  })
  window.once('ready-to-show', () => window.show())
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('will-navigate', (event, navigationUrl) => {
    if (VITE_DEV_SERVER_URL) {
      try { if (new URL(navigationUrl).origin === new URL(VITE_DEV_SERVER_URL).origin) return } catch { /* reject malformed URL */ }
    }
    event.preventDefault()
  })
  if (VITE_DEV_SERVER_URL) void window.loadURL(VITE_DEV_SERVER_URL)
  else void window.loadFile(path.join(RENDERER_DIST, 'index.html'))
}

app.whenReady().then(() => {
  registerHandlers()
  getDatabase()
  createWindow()
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow() })
}).catch((error: unknown) => {
  console.error('ShopLedger startup failed:', error)
  app.quit()
})

app.on('before-quit', () => closeDatabase())
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
app.on('web-contents-created', (_event, contents) => {
  contents.on('will-attach-webview', (event) => event.preventDefault())
})

export function formatIpcError(error: unknown): string {
  if (error instanceof ZodError) return error.issues.map((issue) => issue.message).join('; ')
  if (error instanceof Error) return error.message
  return 'An unexpected database error occurred.'
}
