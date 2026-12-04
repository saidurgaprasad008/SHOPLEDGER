import { useEffect, useState } from 'react'
import './App.css'

type NavItem = {
  label: string
  icon: string
  section: string
}

const navItems: NavItem[] = [
  { label: 'Dashboard', icon: '▦', section: 'overview' },
  { label: 'POS / Billing', icon: '▣', section: 'sales' },
  { label: 'Products', icon: '◫', section: 'catalog' },
  { label: 'Categories', icon: '▤', section: 'catalog' },
  { label: 'Inventory', icon: '▥', section: 'stock' },
  { label: 'Customers', icon: '♙', section: 'people' },
  { label: 'Sales History', icon: '▧', section: 'sales' },
  { label: 'Returns', icon: '↶', section: 'sales' },
  { label: 'Reports', icon: '▥', section: 'overview' },
  { label: 'Users', icon: '♧', section: 'admin' },
  { label: 'Settings', icon: '⚙', section: 'admin' },
]

const demoProducts = [
  { name: 'Rice 1 kg', category: 'Grains', price: 65, stock: '48.000 kg', status: 'In stock' },
  { name: 'Toor Dal 1 kg', category: 'Pulses', price: 145, stock: '3.000 kg', status: 'Low stock' },
  { name: 'Sunflower Oil 1 L', category: 'Oils', price: 135, stock: '22 units', status: 'In stock' },
  { name: 'Bath Soap', category: 'Personal Care', price: 35, stock: '4 units', status: 'Low stock' },
]

const money = (value: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)

function App() {
  const [active, setActive] = useState('Dashboard')
  const [version, setVersion] = useState('Checking…')
  const [search, setSearch] = useState('')

  useEffect(() => {
    let mounted = true
    window.shopLedger
      .getAppVersion()
      .then((value) => {
        if (mounted) setVersion(value)
      })
      .catch(() => {
        if (mounted) setVersion('Unavailable')
      })
    return () => {
      mounted = false
    }
  }, [])

  const visibleProducts = demoProducts.filter((product) =>
    `${product.name} ${product.category}`.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand">
            <div className="brand-mark">S</div>
            <div>
              <div className="brand-name">ShopLedger</div>
              <div className="brand-subtitle">Retail Management</div>
            </div>
          </div>
          <div className="nav-caption">WORKSPACE</div>
          <nav className="navigation" aria-label="Primary navigation">
            {navItems.map((item) => (
              <button
                className={`nav-item ${active === item.label ? 'active' : ''}`}
                key={item.label}
                onClick={() => setActive(item.label)}
                type="button"
              >
                <span className="nav-icon" aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
                {item.label === 'POS / Billing' && <span className="nav-shortcut">F2</span>}
              </button>
            ))}
          </nav>
        </div>
        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="avatar">AD</div>
            <div className="user-copy">
              <strong>Admin</strong>
              <span>Administrator</span>
            </div>
            <span className="user-menu">···</span>
          </div>
          <div className="sidebar-version">Desktop app · v{version}</div>
        </div>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div className="breadcrumbs"><span>ShopLedger</span><span className="crumb-separator">/</span><strong>{active}</strong></div>
          <div className="topbar-actions">
            <label className="search-box">
              <span aria-hidden="true">⌕</span>
              <input
                aria-label="Search demo products"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products"
                value={search}
              />
              <kbd>⌘ K</kbd>
            </label>
            <button className="icon-button" type="button" aria-label="Notifications">♧</button>
            <div className="top-avatar">AD</div>
          </div>
        </header>

        <div className="page-content">
          <section className="page-heading">
            <div>
              <div className="eyebrow">FRIDAY, 4 DECEMBER 2026</div>
              <h1>{active}</h1>
              <p>Welcome back. Here is your store overview for today.</p>
            </div>
            <div className="heading-actions">
              <button className="button button-secondary" type="button">Export report</button>
              <button className="button button-primary" type="button" onClick={() => setActive('POS / Billing')}>＋ New sale</button>
            </div>
          </section>

          <section className="summary-grid" aria-label="Today's summary">
            <article className="summary-card">
              <div className="summary-top"><span className="summary-label">Today's sales</span><span className="summary-icon blue">₹</span></div>
              <div className="summary-value">₹24,850</div>
              <div className="summary-foot"><span className="positive">↑ 12.8%</span><span>vs yesterday</span></div>
            </article>
            <article className="summary-card">
              <div className="summary-top"><span className="summary-label">Orders today</span><span className="summary-icon violet">▤</span></div>
              <div className="summary-value">38</div>
              <div className="summary-foot"><span className="positive">↑ 8.2%</span><span>vs yesterday</span></div>
            </article>
            <article className="summary-card">
              <div className="summary-top"><span className="summary-label">Average order value</span><span className="summary-icon amber">↗</span></div>
              <div className="summary-value">₹654</div>
              <div className="summary-foot"><span className="positive">↑ 4.1%</span><span>vs yesterday</span></div>
            </article>
            <article className="summary-card">
              <div className="summary-top"><span className="summary-label">Low stock items</span><span className="summary-icon red">!</span></div>
              <div className="summary-value">07</div>
              <div className="summary-foot"><span className="warning-text">Needs attention</span><span>in inventory</span></div>
            </article>
          </section>

          <section className="content-grid">
            <article className="panel sales-panel">
              <div className="panel-heading">
                <div><h2>Sales overview</h2><p>Daily sales performance</p></div>
                <select aria-label="Sales period" defaultValue="7 days"><option>7 days</option><option>30 days</option></select>
              </div>
              <div className="chart-summary"><strong>₹24,850</strong><span className="positive">↑ 12.8%</span><small>Compared with previous period</small></div>
              <div className="chart" role="img" aria-label="Illustrative sales trend across seven days">
                <div className="chart-y-labels"><span>₹30k</span><span>₹20k</span><span>₹10k</span><span>₹0</span></div>
                <div className="chart-plot">
                  <div className="chart-gridline line-one"/><div className="chart-gridline line-two"/><div className="chart-gridline line-three"/><div className="chart-gridline line-four"/>
                  <svg viewBox="0 0 700 190" preserveAspectRatio="none" aria-hidden="true">
                    <defs><linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#2563EB" stopOpacity=".18"/><stop offset="100%" stopColor="#2563EB" stopOpacity="0"/></linearGradient></defs>
                    <path d="M0 145 C45 130 55 115 100 122 S160 145 200 110 S260 85 300 100 S360 130 400 82 S470 95 500 65 S570 78 600 42 S660 60 700 18 L700 190 L0 190 Z" fill="url(#areaFill)"/>
                    <path d="M0 145 C45 130 55 115 100 122 S160 145 200 110 S260 85 300 100 S360 130 400 82 S470 95 500 65 S570 78 600 42 S660 60 700 18" fill="none" stroke="#2563EB" strokeWidth="3" vectorEffect="non-scaling-stroke"/>
                  </svg>
                  <div className="chart-x-labels"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>
                </div>
              </div>
            </article>

            <article className="panel payment-panel">
              <div className="panel-heading"><div><h2>Payment breakdown</h2><p>Today's collection</p></div><button className="more-button" type="button" aria-label="More payment options">···</button></div>
              <div className="payment-total">₹24,850</div>
              <div className="payment-bar"><span className="upi"/><span className="cash"/><span className="card"/></div>
              <div className="payment-legend">
                <div><span className="legend-dot upi-dot"/><span>UPI</span><strong>₹12,850</strong><small>51.7%</small></div>
                <div><span className="legend-dot cash-dot"/><span>Cash</span><strong>₹10,000</strong><small>40.2%</small></div>
                <div><span className="legend-dot card-dot"/><span>Card</span><strong>₹2,000</strong><small>8.1%</small></div>
              </div>
            </article>
          </section>

          <section className="lower-grid">
            <article className="panel table-panel">
              <div className="panel-heading"><div><h2>Product snapshot</h2><p>Quick view of frequently monitored items</p></div><button className="text-button" type="button" onClick={() => setActive('Products')}>View products <span>→</span></button></div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>PRODUCT</th><th>CATEGORY</th><th>SELLING PRICE</th><th>STOCK</th><th>STATUS</th></tr></thead>
                  <tbody>
                    {visibleProducts.map((product) => (
                      <tr key={product.name}>
                        <td><strong>{product.name}</strong></td><td>{product.category}</td><td className="numeric">{money(product.price)}</td><td className="numeric">{product.stock}</td>
                        <td><span className={`status ${product.status === 'In stock' ? 'status-good' : 'status-warn'}`}>{product.status}</span></td>
                      </tr>
                    ))}
                    {visibleProducts.length === 0 && <tr><td colSpan={5} className="empty-state">No matching demo products.</td></tr>}
                  </tbody>
                </table>
              </div>
            </article>
            <article className="panel activity-panel">
              <div className="panel-heading"><div><h2>Recent activity</h2><p>Latest store updates</p></div><button className="more-button" type="button" aria-label="More activity">···</button></div>
              <div className="activity-list">
                <div className="activity-item"><span className="activity-mark blue-mark">₹</span><div><strong>New sale completed</strong><p>Invoice #INV-2026-0148 · UPI</p><small>2 minutes ago</small></div><b>₹1,250</b></div>
                <div className="activity-item"><span className="activity-mark amber-mark">!</span><div><strong>Low stock alert</strong><p>Toor Dal 1 kg is running low</p><small>18 minutes ago</small></div></div>
                <div className="activity-item"><span className="activity-mark green-mark">＋</span><div><strong>Stock updated</strong><p>Rice 1 kg · 20.000 kg added</p><small>42 minutes ago</small></div></div>
              </div>
            </article>
          </section>

          <footer className="page-footer"><span>ShopLedger · Offline retail management</span><span>Demo data · No changes are saved yet</span></footer>
        </div>
      </main>
    </div>
  )
}

export default App
