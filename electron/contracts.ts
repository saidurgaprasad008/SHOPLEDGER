export type CategoryRecord = { id: number; name: string; description: string; productCount: number; createdAt: string; updatedAt: string }
export type ProductRecord = {
  id: number; name: string; sku: string; barcode: string; description: string; categoryId: number; categoryName: string
  sellingPrice: number; gstRate: number; unit: string; stockQuantity: number; lowStockThreshold: number
  isActive: boolean; createdAt: string; updatedAt: string
}
export type CategoryInput = { name: string; description: string }
export type ProductInput = Omit<ProductRecord, 'id' | 'categoryName' | 'createdAt' | 'updatedAt'>
export type ProductFilters = { search?: string; categoryId?: number; stockStatus?: 'all' | 'low' | 'in-stock' }
export type DatabaseStatus = { connected: boolean; location: string }
export type ShopLedgerAPI = {
  getAppVersion: () => Promise<string>
  getDatabaseStatus: () => Promise<DatabaseStatus>
  listCategories: (search?: string) => Promise<CategoryRecord[]>
  createCategory: (input: CategoryInput) => Promise<CategoryRecord>
  updateCategory: (input: CategoryInput & { id: number }) => Promise<CategoryRecord>
  deleteCategory: (id: number) => Promise<void>
  listProducts: (filters?: ProductFilters) => Promise<ProductRecord[]>
  createProduct: (input: ProductInput) => Promise<ProductRecord>
  updateProduct: (input: ProductInput & { id: number }) => Promise<ProductRecord>
  deleteProduct: (id: number) => Promise<void>
}
