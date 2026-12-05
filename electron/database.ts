import Database from 'better-sqlite3'
import { app } from 'electron'
import fs from 'node:fs'
import path from 'node:path'

export type CategoryRecord = {
  id: number
  name: string
  description: string
  productCount: number
  createdAt: string
  updatedAt: string
}

export type ProductRecord = {
  id: number
  name: string
  sku: string
  barcode: string
  description: string
  categoryId: number
  categoryName: string
  sellingPrice: number
  gstRate: number
  unit: string
  stockQuantity: number
  lowStockThreshold: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

let database: Database.Database | null = null

type ProductDbRow = Omit<ProductRecord, 'isActive'> & { isActive: number }

export function getDatabase(): Database.Database {
  if (database) return database
  const directory = app.getPath('userData')
  fs.mkdirSync(directory, { recursive: true })
  database = new Database(path.join(directory, 'shopledger.sqlite'))
  database.pragma('journal_mode = WAL')
  database.pragma('foreign_keys = ON')
  database.pragma('busy_timeout = 5000')
  migrate(database)
  seed(database)
  return database
}

function migrate(db: Database.Database): void {
  const version = Number(db.pragma('user_version', { simple: true }))
  if (version < 1) {
    db.transaction(() => {
      db.exec(`
        CREATE TABLE categories (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL COLLATE NOCASE UNIQUE,
          description TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE products (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          sku TEXT NOT NULL COLLATE NOCASE UNIQUE,
          barcode TEXT COLLATE NOCASE UNIQUE,
          description TEXT NOT NULL DEFAULT '',
          category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
          selling_price REAL NOT NULL CHECK (selling_price >= 0),
          gst_rate REAL NOT NULL CHECK (gst_rate IN (0, 5, 18, 40)),
          unit TEXT NOT NULL DEFAULT 'piece',
          stock_quantity REAL NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
          low_stock_threshold REAL NOT NULL DEFAULT 0 CHECK (low_stock_threshold >= 0),
          is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
        CREATE INDEX idx_products_name ON products(name COLLATE NOCASE);
        CREATE INDEX idx_products_category ON products(category_id);
        CREATE INDEX idx_products_stock ON products(stock_quantity, low_stock_threshold);
        PRAGMA user_version = 1;
      `)
    })()
  }
}

function seed(db: Database.Database): void {
  const countRow = db.prepare('SELECT COUNT(*) AS count FROM categories').get() as { count: number } | undefined
  const count = Number(countRow?.count ?? 0)
  if (count > 0) return
  const insertCategory = db.prepare('INSERT INTO categories (name, description) VALUES (?, ?)')
  const categories = [
    ['Grains', 'Rice, wheat and other staple grains'],
    ['Pulses', 'Lentils, beans and pulses'],
    ['Oils', 'Cooking oils and edible fats'],
    ['Personal Care', 'Daily personal care products'],
    ['Snacks', 'Packaged snacks and biscuits'],
  ]
  const ids = new Map<string, number>()
  const transaction = db.transaction(() => {
    for (const [name, description] of categories) {
      const result = insertCategory.run(name, description)
      ids.set(name, Number(result.lastInsertRowid))
    }
    const insertProduct = db.prepare(`INSERT INTO products
      (name, sku, barcode, description, category_id, selling_price, gst_rate, unit, stock_quantity, low_stock_threshold)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    const products: Array<[string, string, string, string, number, number, number, string, number, number]> = [
      ['Rice 1 kg', 'RICE-001', '8901000000011', 'Premium everyday rice', ids.get('Grains')!, 65, 5, 'kg', 48, 5],
      ['Toor Dal 1 kg', 'PULSE-001', '8901000000012', 'Toor dal pack', ids.get('Pulses')!, 145, 5, 'kg', 3, 5],
      ['Sunflower Oil 1 L', 'OIL-001', '8901000000013', 'Refined sunflower oil', ids.get('Oils')!, 135, 5, 'litre', 22, 5],
      ['Bath Soap', 'CARE-001', '8901000000014', 'Daily-use bathing soap', ids.get('Personal Care')!, 35, 18, 'piece', 4, 5],
      ['Tea Powder 250 g', 'TEA-001', '8901000000015', 'Packaged tea powder', ids.get('Snacks')!, 95, 5, 'packet', 18, 4],
      ['Biscuits', 'SNACK-001', '8901000000016', 'Packaged biscuits', ids.get('Snacks')!, 20, 5, 'packet', 64, 10],
    ]
    for (const product of products) insertProduct.run(...product)
  })
  transaction()
}

const productSelect = `SELECT p.id, p.name, p.sku, COALESCE(p.barcode, '') AS barcode,
  p.description, p.category_id AS categoryId, c.name AS categoryName,
  p.selling_price AS sellingPrice, p.gst_rate AS gstRate, p.unit,
  p.stock_quantity AS stockQuantity, p.low_stock_threshold AS lowStockThreshold,
  p.is_active AS isActive, p.created_at AS createdAt, p.updated_at AS updatedAt
  FROM products p JOIN categories c ON c.id = p.category_id`

export function listProducts(filters: { search?: string; categoryId?: number; stockStatus?: string }): ProductRecord[] {
  const db = getDatabase()
  const clauses: string[] = []
  const params: (string | number)[] = []
  if (filters.search?.trim()) {
    clauses.push('(p.name LIKE ? OR p.sku LIKE ? OR p.barcode LIKE ?)')
    const term = `%${filters.search.trim()}%`
    params.push(term, term, term)
  }
  if (filters.categoryId) { clauses.push('p.category_id = ?'); params.push(filters.categoryId) }
  if (filters.stockStatus === 'low') clauses.push('p.stock_quantity <= p.low_stock_threshold')
  if (filters.stockStatus === 'in-stock') clauses.push('p.stock_quantity > p.low_stock_threshold')
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : ''
  const rows = db.prepare(`${productSelect} ${where} ORDER BY p.name COLLATE NOCASE`).all(...params) as ProductDbRow[]
  return rows.map((row) => ({ ...row, isActive: Boolean(row.isActive) }))
}

export function listCategories(search = ''): CategoryRecord[] {
  const term = `%${search.trim()}%`
  return getDatabase().prepare(`SELECT c.id, c.name, c.description,
    COUNT(p.id) AS productCount, c.created_at AS createdAt, c.updated_at AS updatedAt
    FROM categories c LEFT JOIN products p ON p.category_id = c.id
    WHERE c.name LIKE ? OR c.description LIKE ?
    GROUP BY c.id ORDER BY c.name COLLATE NOCASE`).all(term, term) as CategoryRecord[]
}

export function createCategory(input: { name: string; description: string }): CategoryRecord {
  const db = getDatabase()
  const result = db.prepare('INSERT INTO categories (name, description) VALUES (?, ?)').run(input.name.trim(), input.description.trim())
  return listCategories().find((item) => item.id === Number(result.lastInsertRowid))!
}

export function updateCategory(input: { id: number; name: string; description: string }): CategoryRecord {
  getDatabase().prepare('UPDATE categories SET name = ?, description = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(input.name.trim(), input.description.trim(), input.id)
  const item = listCategories().find((category) => category.id === input.id)
  if (!item) throw new Error('Category not found.')
  return item
}

export function deleteCategory(id: number): void {
  const db = getDatabase()
  const countRow = db.prepare('SELECT COUNT(*) AS count FROM products WHERE category_id = ?').get(id) as { count: number } | undefined
  const count = Number(countRow?.count ?? 0)
  if (count > 0) throw new Error(`This category contains ${count} product(s). Reassign or delete those products first.`)
  const result = db.prepare('DELETE FROM categories WHERE id = ?').run(id)
  if (result.changes === 0) throw new Error('Category not found.')
}

export type ProductInput = Omit<ProductRecord, 'id' | 'categoryName' | 'createdAt' | 'updatedAt' | 'isActive'> & { isActive?: boolean }

export function createProduct(input: ProductInput): ProductRecord {
  const result = getDatabase().prepare(`INSERT INTO products
    (name, sku, barcode, description, category_id, selling_price, gst_rate, unit, stock_quantity, low_stock_threshold, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(input.name.trim(), input.sku.trim(), input.barcode.trim() || null, input.description.trim(), input.categoryId, input.sellingPrice, input.gstRate, input.unit, input.stockQuantity, input.lowStockThreshold, input.isActive === false ? 0 : 1)
  return getProduct(Number(result.lastInsertRowid))!
}

export function updateProduct(input: ProductInput & { id: number }): ProductRecord {
  const result = getDatabase().prepare(`UPDATE products SET name = ?, sku = ?, barcode = ?, description = ?, category_id = ?,
    selling_price = ?, gst_rate = ?, unit = ?, stock_quantity = ?, low_stock_threshold = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?`)
    .run(input.name.trim(), input.sku.trim(), input.barcode.trim() || null, input.description.trim(), input.categoryId, input.sellingPrice, input.gstRate, input.unit, input.stockQuantity, input.lowStockThreshold, input.isActive === false ? 0 : 1, input.id)
  if (result.changes === 0) throw new Error('Product not found.')
  return getProduct(input.id)!
}

export function deleteProduct(id: number): void {
  const result = getDatabase().prepare('DELETE FROM products WHERE id = ?').run(id)
  if (result.changes === 0) throw new Error('Product not found.')
}

function getProduct(id: number): ProductRecord | undefined {
  const row = getDatabase().prepare(`${productSelect} WHERE p.id = ?`).get(id) as ProductDbRow | undefined
  return row ? { ...row, isActive: Boolean(row.isActive) } : undefined
}

export function closeDatabase(): void {
  database?.close()
  database = null
}
