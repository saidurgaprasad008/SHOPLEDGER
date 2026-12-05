# Milestone 2 — Change summary

- Replaced the Vite + React starter screen with the ShopLedger shell and dashboard layout.
- Added the application version status through the typed preload bridge.
- Added a restrictive Content Security Policy compatible with local app assets and the configured Vite development websocket.
- Tightened navigation checks: development navigation is limited to the exact Vite origin; production renderer-initiated navigation is denied.
- Changed BrowserWindow usage to a local constant to avoid nullable window access patterns.
- Blocked renderer-created webviews.
- Preserved `contextIsolation: true`, `nodeIntegration: false`, and `sandbox: true`.
- Included the provided ShopLedger design system as a project reference.

No database, persistent business records, authentication, billing or product-management logic is included in this milestone.


# Milestone 3 — Database-driven catalog

- Added a local SQLite database with a versioned migration and first-run demo seed data.
- Added Products and Categories CRUD screens backed by persistent SQLite records.
- Added search, category and stock filters, SKU/barcode uniqueness, GST preset validation and low-stock thresholds.
- Added category product counts and prevented deletion of categories that still contain products.
- Added a typed, context-isolated preload API and Zod validation at the IPC boundary.
- Added native `better-sqlite3` rebuild and Electron cached-runtime repair setup.
- Added database status and resolved local database path to the dashboard.

This source ZIP has not been built against downloaded dependencies in the authoring environment because npm registry access was unavailable. Run the setup and verification checklist in README.md on the development machine before treating Milestone 3 as complete.
