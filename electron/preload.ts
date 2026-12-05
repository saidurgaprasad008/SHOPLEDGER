import { contextBridge, ipcRenderer } from 'electron'
import type { CategoryInput, ProductFilters, ProductInput, ShopLedgerAPI } from './contracts'

const shopLedgerAPI: ShopLedgerAPI = Object.freeze({
  getAppVersion: () => ipcRenderer.invoke('app:get-version'),
  getDatabaseStatus: () => ipcRenderer.invoke('db:get-status'),
  listCategories: (search = '') => ipcRenderer.invoke('categories:list', { search }),
  createCategory: (input: CategoryInput) => ipcRenderer.invoke('categories:create', input),
  updateCategory: (input: CategoryInput & { id: number }) => ipcRenderer.invoke('categories:update', input),
  deleteCategory: (id: number) => ipcRenderer.invoke('categories:delete', { id }),
  listProducts: (filters: ProductFilters = {}) => ipcRenderer.invoke('products:list', filters),
  createProduct: (input: ProductInput) => ipcRenderer.invoke('products:create', input),
  updateProduct: (input: ProductInput & { id: number }) => ipcRenderer.invoke('products:update', input),
  deleteProduct: (id: number) => ipcRenderer.invoke('products:delete', { id }),
})

contextBridge.exposeInMainWorld('shopLedger', shopLedgerAPI)
