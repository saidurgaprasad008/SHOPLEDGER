# ShopLedger — Milestone 3

ShopLedger is an offline-first desktop retail management application built with Electron, React, TypeScript and SQLite. This milestone turns the Products and Categories areas into working database-backed modules.

## Included in this milestone

- SQLite database stored in Electron's per-user application data directory (`shopledger.sqlite`), not in the installation directory.
- Versioned schema migration (`PRAGMA user_version`) and first-run demo seed data.
- Products: create, read, update and delete; SKU/barcode uniqueness; category assignment; GST presets (0%, 5%, 18%, 40%); unit, price, stock, low-stock threshold and active status.
- Product search by name, SKU or barcode, plus category and stock filters.
- Categories: create, read, update and delete; product counts; category deletion blocked while products are assigned.
- SQLite foreign keys, check constraints, indexes, WAL mode and a busy timeout.
- Zod validation at the Electron IPC boundary.
- Context-isolated preload API. The renderer has no direct Node.js or SQLite access.
- A post-install repair helper for Electron's local binary cache issue, followed by native-module rebuilding for Electron.

Other navigation areas remain clearly marked as future modules. Their presence in the sidebar does not imply that their business workflows are implemented yet.

## Requirements

- Node.js 20 or newer (the development machine used for this project is on Node 26).
- npm.
- Linux development is supported. Linux AppImage packaging is configured. Windows NSIS packaging is configured and should be built/tested on a Windows runner.

## Setup on Linux

Extract the ZIP, open a terminal in the project directory, then run:

```bash
npm install
```

The `postinstall` script checks/repairs the Electron runtime if its archive is already cached, then rebuilds `better-sqlite3` for the Electron version in this project.

Start the desktop app in development mode:

```bash
npm run dev
```

Run quality checks:

```bash
npx tsc --noEmit
npm run lint
```

Build the Linux AppImage:

```bash
npm run build
```

The AppImage is written under `release/0.0.0/`.

## Database location

The database is created under Electron's `app.getPath('userData')` directory. On Linux this is normally under `~/.config/ShopLedger/` (the exact directory depends on the Electron app identity and desktop environment). The app's dashboard displays the resolved full path. Removing or replacing the application installation does not remove this database.

## Demo data

On first launch the database is seeded with five categories and six sample products. Seeding runs only when the categories table is empty. It does not overwrite existing user data.

## Important implementation notes

- Prices are stored as numeric values; GST rates are restricted to the project's configured presets.
- Quantities support three decimal places in the UI.
- Category names and product SKUs are case-insensitively unique. Barcodes are unique when provided.
- Product deletion is currently a catalog operation. Future sales/invoice modules should introduce historical references and soft-delete/archive rules before products can be removed after being sold.
- This milestone is a development/demo foundation, not a claim of statutory GST compliance.

## Milestone 3 verification checklist

1. Run `npm install` and confirm the postinstall step completes.
2. Run `npx tsc --noEmit` and `npm run lint`.
3. Run `npm run dev` and verify Products and Categories open.
4. Create, edit and delete a product; verify SKU/barcode duplicate validation.
5. Create, edit and delete an empty category; verify a category with assigned products cannot be deleted.
6. Close and reopen the app; verify records persist.
7. Build and launch the AppImage; repeat the persistence test in the packaged app.

The packaged-app and local-device verification must be performed on the target machine before marking this milestone complete.
