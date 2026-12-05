import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import type { CategoryRecord, ProductInput, ProductRecord } from '../electron/contracts'
import './App.css'

type NavItem = { label: string; icon: string }
const navItems: NavItem[] = [
  { label: 'Dashboard', icon: '▦' }, { label: 'POS / Billing', icon: '▣' },
  { label: 'Products', icon: '◫' }, { label: 'Categories', icon: '▤' },
  { label: 'Inventory', icon: '▥' }, { label: 'Customers', icon: '♙' },
  { label: 'Sales History', icon: '▧' }, { label: 'Returns', icon: '↶' },
  { label: 'Reports', icon: '▥' }, { label: 'Users', icon: '♧' }, { label: 'Settings', icon: '⚙' },
]
const money = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(value)
const emptyProduct: ProductInput = { name: '', sku: '', barcode: '', description: '', categoryId: 0, sellingPrice: 0, gstRate: 5, unit: 'piece', stockQuantity: 0, lowStockThreshold: 0, isActive: true }
const units = ['kg', 'gram', 'litre', 'ml', 'piece', 'packet', 'box', 'dozen'] as const

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

function App() {
  const [active, setActive] = useState('Dashboard')
  const [version, setVersion] = useState('Checking…')
  const [databaseReady, setDatabaseReady] = useState(false)
  const [databaseLocation, setDatabaseLocation] = useState('')
  const [products, setProducts] = useState<ProductRecord[]>([])
  const [categories, setCategories] = useState<CategoryRecord[]>([])
  const [productSearch, setProductSearch] = useState('')
  const [categorySearch, setCategorySearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [stockFilter, setStockFilter] = useState('all')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [productModal, setProductModal] = useState(false)
  const [categoryModal, setCategoryModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState<ProductRecord | null>(null)
  const [editingCategory, setEditingCategory] = useState<CategoryRecord | null>(null)
  const [productForm, setProductForm] = useState<ProductInput>(emptyProduct)
  const [categoryForm, setCategoryForm] = useState({ name: '', description: '' })

  const loadCategories = useCallback(async () => {
    const result = await window.shopLedger.listCategories()
    setCategories(result)
  }, [])

  const loadProducts = useCallback(async () => {
    const result = await window.shopLedger.listProducts({
      search: productSearch,
      categoryId: categoryFilter === 'all' ? undefined : Number(categoryFilter),
      stockStatus: stockFilter as 'all' | 'low' | 'in-stock',
    })
    setProducts(result)
  }, [categoryFilter, productSearch, stockFilter])

  const refresh = useCallback(async () => {
    try {
      const status = await window.shopLedger.getDatabaseStatus()
      setDatabaseReady(status.connected)
      setDatabaseLocation(status.location)
      await Promise.all([loadCategories(), loadProducts()])
      setError('')
    } catch (reason) {
      setError(errorMessage(reason))
      setDatabaseReady(false)
    }
  }, [loadCategories, loadProducts])

  useEffect(() => {
    let mounted = true
    window.shopLedger.getAppVersion().then((value) => { if (mounted) setVersion(value) }).catch(() => { if (mounted) setVersion('Unavailable') })
    refresh().catch(() => undefined)
    return () => { mounted = false }
  }, [refresh])

  useEffect(() => { if (databaseReady) loadProducts().catch((reason: unknown) => setError(errorMessage(reason))) }, [databaseReady, loadProducts])

  const lowStockCount = useMemo(() => products.filter((item) => item.stockQuantity <= item.lowStockThreshold).length, [products])

  function openNewProduct() {
    setEditingProduct(null)
    setProductForm({ ...emptyProduct, categoryId: categories[0]?.id ?? 0 })
    setProductModal(true)
    setError('')
  }

  function openEditProduct(product: ProductRecord) {
    setEditingProduct(product)
    setProductForm({
      name: product.name, sku: product.sku, barcode: product.barcode, description: product.description,
      categoryId: product.categoryId, sellingPrice: product.sellingPrice, gstRate: product.gstRate as ProductInput['gstRate'],
      unit: product.unit as ProductInput['unit'], stockQuantity: product.stockQuantity,
      lowStockThreshold: product.lowStockThreshold, isActive: product.isActive,
    })
    setProductModal(true)
    setError('')
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true); setError(''); setNotice('')
    try {
      if (editingProduct) await window.shopLedger.updateProduct({ ...productForm, id: editingProduct.id })
      else await window.shopLedger.createProduct(productForm)
      setProductModal(false)
      setNotice(editingProduct ? 'Product updated successfully.' : 'Product created successfully.')
      await Promise.all([loadProducts(), loadCategories()])
    } catch (reason) { setError(errorMessage(reason)) } finally { setBusy(false) }
  }

  function openNewCategory() {
    setEditingCategory(null); setCategoryForm({ name: '', description: '' }); setCategoryModal(true); setError('')
  }

  function openEditCategory(category: CategoryRecord) {
    setEditingCategory(category); setCategoryForm({ name: category.name, description: category.description }); setCategoryModal(true); setError('')
  }

  async function saveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('')
    try {
      if (editingCategory) await window.shopLedger.updateCategory({ ...categoryForm, id: editingCategory.id })
      else await window.shopLedger.createCategory(categoryForm)
      setCategoryModal(false); setNotice(editingCategory ? 'Category updated successfully.' : 'Category created successfully.')
      await Promise.all([loadCategories(), loadProducts()])
    } catch (reason) { setError(errorMessage(reason)) } finally { setBusy(false) }
  }

  async function removeProduct(product: ProductRecord) {
    if (!window.confirm(`Delete ${product.name}? This cannot be undone.`)) return
    setError(''); setNotice('')
    try { await window.shopLedger.deleteProduct(product.id); setNotice('Product deleted.'); await Promise.all([loadProducts(), loadCategories()]) }
    catch (reason) { setError(errorMessage(reason)) }
  }

  async function removeCategory(category: CategoryRecord) {
    if (!window.confirm(`Delete category “${category.name}”?`)) return
    setError(''); setNotice('')
    try { await window.shopLedger.deleteCategory(category.id); setNotice('Category deleted.'); await loadCategories() }
    catch (reason) { setError(errorMessage(reason)) }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand"><div className="brand-mark">S</div><div><div className="brand-name">ShopLedger</div><div className="brand-subtitle">Retail Management</div></div></div>
          <div className="nav-caption">WORKSPACE</div>
          <nav className="navigation" aria-label="Primary navigation">
            {navItems.map((item) => <button className={`nav-item ${active === item.label ? 'active' : ''}`} key={item.label} onClick={() => { setActive(item.label); setError(''); setNotice('') }} type="button"><span className="nav-icon" aria-hidden="true">{item.icon}</span><span>{item.label}</span>{item.label === 'POS / Billing' && <span className="nav-shortcut">F2</span>}</button>)}
          </nav>
        </div>
        <div className="sidebar-footer"><div className="user-chip"><div className="avatar">AD</div><div className="user-copy"><strong>Admin</strong><span>Administrator</span></div><span className="user-menu">···</span></div><div className="sidebar-version">Desktop app · v{version}</div></div>
      </aside>

      <main className="workspace">
        <header className="topbar"><div className="breadcrumbs"><span>ShopLedger</span><span className="crumb-separator">/</span><strong>{active}</strong></div><div className="topbar-actions"><div className="database-indicator"><span className={databaseReady ? 'dot-online' : 'dot-offline'} />{databaseReady ? 'Local database connected' : 'Database unavailable'}</div><div className="top-avatar">AD</div></div></header>
        <div className="page-content">
          {notice && <div className="notice-banner" role="status">{notice}<button type="button" onClick={() => setNotice('')} aria-label="Dismiss notification">×</button></div>}
          {error && !productModal && !categoryModal && <div className="error-banner" role="alert">{error}<button type="button" onClick={() => setError('')} aria-label="Dismiss error">×</button></div>}

          {active === 'Products' ? <>
            <section className="page-heading"><div><div className="eyebrow">CATALOG MANAGEMENT</div><h1>Products</h1><p>Manage your retail catalog, pricing, tax and stock levels.</p></div><div className="heading-actions"><button className="button button-secondary" type="button" onClick={() => refresh()}>↻ Refresh</button><button className="button button-primary" type="button" onClick={openNewProduct} disabled={categories.length === 0}>＋ Add product</button></div></section>
            <section className="catalog-stats"><div className="summary-card"><span className="summary-label">Total products</span><strong>{products.length}</strong></div><div className="summary-card"><span className="summary-label">Low stock in current view</span><strong className="text-amber">{lowStockCount}</strong></div><div className="summary-card"><span className="summary-label">Categories</span><strong>{categories.length}</strong></div><div className="summary-card"><span className="summary-label">Active products</span><strong>{products.filter((item) => item.isActive).length}</strong></div></section>
            <section className="panel catalog-panel"><div className="catalog-toolbar"><label className="catalog-search">⌕ <input value={productSearch} onChange={(event) => setProductSearch(event.target.value)} placeholder="Search name, SKU or barcode" /></label><select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} aria-label="Filter by category"><option value="all">All categories</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select><select value={stockFilter} onChange={(event) => setStockFilter(event.target.value)} aria-label="Filter by stock"><option value="all">All stock</option><option value="low">Low stock</option><option value="in-stock">In stock</option></select></div>
              <div className="table-wrap"><table className="data-table"><thead><tr><th>PRODUCT</th><th>SKU / BARCODE</th><th>CATEGORY</th><th>PRICE</th><th>GST</th><th>STOCK</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{products.map((product) => <tr key={product.id}><td><strong>{product.name}</strong><small className="table-subtext">{product.description || '—'}</small></td><td><strong>{product.sku}</strong><small className="table-subtext">{product.barcode || 'No barcode'}</small></td><td>{product.categoryName}</td><td className="numeric">{money(product.sellingPrice)}</td><td>{product.gstRate}%</td><td className="numeric">{product.stockQuantity.toFixed(3)} {product.unit}</td><td><span className={`status ${!product.isActive ? 'status-muted' : product.stockQuantity <= product.lowStockThreshold ? 'status-warn' : 'status-good'}`}>{!product.isActive ? 'Inactive' : product.stockQuantity <= product.lowStockThreshold ? 'Low stock' : 'In stock'}</span></td><td><div className="row-actions"><button type="button" onClick={() => openEditProduct(product)}>Edit</button><button type="button" className="danger-action" onClick={() => removeProduct(product)}>Delete</button></div></td></tr>)}{products.length === 0 && <tr><td colSpan={8} className="empty-state">No products found. Add a product or change your filters.</td></tr>}</tbody></table></div>
              <div className="table-footnote">Showing {products.length} product{products.length === 1 ? '' : 's'} · Changes are saved locally on this device.</div>
            </section>
          </> : active === 'Categories' ? <>
            <section className="page-heading"><div><div className="eyebrow">CATALOG ORGANIZATION</div><h1>Categories</h1><p>Organize products into clear groups for faster retail operations.</p></div><div className="heading-actions"><button className="button button-secondary" type="button" onClick={() => refresh()}>↻ Refresh</button><button className="button button-primary" type="button" onClick={openNewCategory}>＋ Add category</button></div></section>
            <section className="catalog-stats category-stats"><div className="summary-card"><span className="summary-label">Total categories</span><strong>{categories.length}</strong></div><div className="summary-card"><span className="summary-label">Products assigned</span><strong>{categories.reduce((sum, item) => sum + item.productCount, 0)}</strong></div><div className="summary-card"><span className="summary-label">Unassigned products</span><strong>0</strong></div></section>
            <section className="panel catalog-panel"><div className="catalog-toolbar"><label className="catalog-search">⌕ <input value={categorySearch} onChange={(event) => setCategorySearch(event.target.value)} placeholder="Search categories" /></label></div><div className="category-grid">{categories.filter((item) => `${item.name} ${item.description}`.toLowerCase().includes(categorySearch.toLowerCase())).map((category) => <article className="category-card" key={category.id}><div className="category-card-top"><span className="category-symbol">▤</span><span className="category-count">{category.productCount} products</span></div><h2>{category.name}</h2><p>{category.description || 'No description added.'}</p><div className="category-card-actions"><button type="button" onClick={() => openEditCategory(category)}>Edit category</button><button type="button" className="danger-action" onClick={() => removeCategory(category)}>Delete</button></div></article>)}{categories.length === 0 && <div className="empty-state">No categories yet. Create your first category.</div>}</div></section>
          </> : <Dashboard active={active} products={products} onOpenProducts={() => setActive('Products')} onOpenBilling={() => setActive('POS / Billing')} databaseReady={databaseReady} databaseLocation={databaseLocation} />}
          <footer className="page-footer"><span>ShopLedger · Offline retail management</span><span>{databaseReady ? 'SQLite · Local data storage enabled' : 'Database connection pending'}</span></footer>
        </div>
      </main>

      {productModal && <div className="modal-backdrop" role="presentation"><form className="editor-modal product-editor" onSubmit={saveProduct}><div className="modal-heading"><div><div className="eyebrow">PRODUCT CATALOG</div><h2>{editingProduct ? 'Edit product' : 'Add product'}</h2><p>Product details, tax and stock are stored locally.</p></div><button type="button" className="modal-close" onClick={() => setProductModal(false)} aria-label="Close">×</button></div>{error && <div className="error-banner">{error}</div>}<div className="form-grid"><label className="form-field span-two">Product name<input required maxLength={120} value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} placeholder="e.g. Basmati Rice 1 kg" /></label><label className="form-field">SKU<input required maxLength={40} value={productForm.sku} onChange={(event) => setProductForm({ ...productForm, sku: event.target.value })} placeholder="RICE-001" /></label><label className="form-field">Barcode<input maxLength={80} value={productForm.barcode} onChange={(event) => setProductForm({ ...productForm, barcode: event.target.value })} placeholder="Optional barcode" /></label><label className="form-field">Category<select required value={productForm.categoryId || ''} onChange={(event) => setProductForm({ ...productForm, categoryId: Number(event.target.value) })}><option value="" disabled>Select category</option>{categories.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label><label className="form-field">Unit<select value={productForm.unit} onChange={(event) => setProductForm({ ...productForm, unit: event.target.value as ProductInput['unit'] })}>{units.map((unit) => <option key={unit}>{unit}</option>)}</select></label><label className="form-field">Selling price (₹)<input required type="number" min="0" step="0.01" value={productForm.sellingPrice} onChange={(event) => setProductForm({ ...productForm, sellingPrice: Number(event.target.value) })} /></label><label className="form-field">GST rate<select value={productForm.gstRate} onChange={(event) => setProductForm({ ...productForm, gstRate: Number(event.target.value) as ProductInput['gstRate'] })}>{[0, 5, 18, 40].map((rate) => <option value={rate} key={rate}>{rate}%</option>)}</select></label><label className="form-field">Opening stock<input required type="number" min="0" step="0.001" value={productForm.stockQuantity} onChange={(event) => setProductForm({ ...productForm, stockQuantity: Number(event.target.value) })} /></label><label className="form-field">Low-stock threshold<input required type="number" min="0" step="0.001" value={productForm.lowStockThreshold} onChange={(event) => setProductForm({ ...productForm, lowStockThreshold: Number(event.target.value) })} /></label><label className="form-field span-two">Description<textarea rows={2} maxLength={500} value={productForm.description} onChange={(event) => setProductForm({ ...productForm, description: event.target.value })} placeholder="Optional product description" /></label><label className="form-checkbox span-two"><input type="checkbox" checked={productForm.isActive} onChange={(event) => setProductForm({ ...productForm, isActive: event.target.checked })} /> Product is active and available for sale</label></div><div className="modal-actions"><button type="button" className="button button-secondary" onClick={() => setProductModal(false)}>Cancel</button><button type="submit" className="button button-primary" disabled={busy || categories.length === 0}>{busy ? 'Saving…' : editingProduct ? 'Save changes' : 'Create product'}</button></div></form></div>}

      {categoryModal && <div className="modal-backdrop" role="presentation"><form className="editor-modal category-editor" onSubmit={saveCategory}><div className="modal-heading"><div><div className="eyebrow">PRODUCT ORGANIZATION</div><h2>{editingCategory ? 'Edit category' : 'Add category'}</h2><p>Use categories to keep the product catalog organized.</p></div><button type="button" className="modal-close" onClick={() => setCategoryModal(false)} aria-label="Close">×</button></div>{error && <div className="error-banner">{error}</div>}<label className="form-field">Category name<input required maxLength={60} value={categoryForm.name} onChange={(event) => setCategoryForm({ ...categoryForm, name: event.target.value })} placeholder="e.g. Household" /></label><label className="form-field category-description">Description<textarea rows={4} maxLength={300} value={categoryForm.description} onChange={(event) => setCategoryForm({ ...categoryForm, description: event.target.value })} placeholder="What types of products belong here?" /></label>{editingCategory && <p className="form-hint">Currently assigned to {editingCategory.productCount} product(s). Categories with products cannot be deleted.</p>}<div className="modal-actions"><button type="button" className="button button-secondary" onClick={() => setCategoryModal(false)}>Cancel</button><button type="submit" className="button button-primary" disabled={busy}>{busy ? 'Saving…' : editingCategory ? 'Save changes' : 'Create category'}</button></div></form></div>}
    </div>
  )
}

function Dashboard({ active, products, onOpenProducts, onOpenBilling, databaseReady, databaseLocation }: { active: string; products: ProductRecord[]; onOpenProducts: () => void; onOpenBilling: () => void; databaseReady: boolean; databaseLocation: string }) {
  const lowStock = products.filter((item) => item.stockQuantity <= item.lowStockThreshold)
  if (active !== 'Dashboard') return <section className="page-heading"><div><div className="eyebrow">COMING IN A FUTURE MILESTONE</div><h1>{active}</h1><p>This module will be connected to the local database in a later milestone. Products and Categories are fully database-driven in this build.</p><div className="future-module-card"><strong>Milestone 3 database foundation</strong><span>{databaseReady ? 'Connected and ready' : 'Waiting for database connection'}</span><small>{databaseLocation}</small></div></div><div className="heading-actions"><button className="button button-secondary" type="button" onClick={onOpenProducts}>View products</button><button className="button button-primary" type="button" onClick={onOpenBilling}>POS / Billing</button></div></section>
  return <>
    <section className="page-heading"><div><div className="eyebrow">FRIDAY, 4 DECEMBER 2026</div><h1>Dashboard</h1><p>Welcome back. Your local product catalog is connected and ready.</p></div><div className="heading-actions"><button className="button button-secondary" type="button" onClick={onOpenProducts}>View catalog</button><button className="button button-primary" type="button" onClick={onOpenBilling}>＋ New sale</button></div></section>
    <section className="summary-grid"><article className="summary-card"><div className="summary-top"><span className="summary-label">Products in catalog</span><span className="summary-icon blue">▦</span></div><div className="summary-value">{products.length}</div><div className="summary-foot">Persisted in local SQLite database</div></article><article className="summary-card"><div className="summary-top"><span className="summary-label">Low stock items</span><span className="summary-icon red">!</span></div><div className="summary-value">{lowStock.length.toString().padStart(2, '0')}</div><div className="summary-foot"><span className="warning-text">Needs attention</span><span>based on thresholds</span></div></article><article className="summary-card"><div className="summary-top"><span className="summary-label">Active products</span><span className="summary-icon violet">✓</span></div><div className="summary-value">{products.filter((item) => item.isActive).length}</div><div className="summary-foot">Available in catalog</div></article><article className="summary-card"><div className="summary-top"><span className="summary-label">Database status</span><span className="summary-icon amber">●</span></div><div className="summary-value dashboard-db-value">{databaseReady ? 'Online' : 'Offline'}</div><div className="summary-foot">SQLite · On this device</div></article></section>
    <section className="lower-grid"><article className="panel table-panel"><div className="panel-heading"><div><h2>Product snapshot</h2><p>Live records from your local database</p></div><button className="text-button" type="button" onClick={onOpenProducts}>Manage products →</button></div><div className="table-wrap"><table><thead><tr><th>PRODUCT</th><th>CATEGORY</th><th>SELLING PRICE</th><th>STOCK</th><th>STATUS</th></tr></thead><tbody>{products.slice(0, 6).map((product) => <tr key={product.id}><td><strong>{product.name}</strong></td><td>{product.categoryName}</td><td className="numeric">{money(product.sellingPrice)}</td><td className="numeric">{product.stockQuantity.toFixed(3)} {product.unit}</td><td><span className={`status ${product.stockQuantity <= product.lowStockThreshold ? 'status-warn' : 'status-good'}`}>{product.stockQuantity <= product.lowStockThreshold ? 'Low stock' : 'In stock'}</span></td></tr>)}{products.length === 0 && <tr><td colSpan={5} className="empty-state">No products yet.</td></tr>}</tbody></table></div></article><article className="panel activity-panel"><div className="panel-heading"><div><h2>Database details</h2><p>Local-first storage information</p></div><span className="status status-good">{databaseReady ? 'Connected' : 'Offline'}</span></div><div className="database-details"><div><span>Engine</span><strong>SQLite</strong></div><div><span>Driver</span><strong>better-sqlite3</strong></div><div><span>Data protection</span><strong>Foreign keys + constraints</strong></div><div><span>Storage location</span><small>{databaseLocation || 'Initializing…'}</small></div></div></article></section>
  </>
}

export default App
