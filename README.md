# ShopLedger — Milestone 2

A complete source snapshot for the ShopLedger Electron desktop application, based on GitHub commit `3fe3172` and extended with the Milestone 2 security hardening and application shell.

## Included in this milestone

- Electron main process with context isolation, disabled Node integration, and renderer sandboxing.
- Restricted preload API exposing only `shopLedger.getAppVersion()`.
- Renderer navigation restricted to the local Vite origin in development; renderer-initiated navigation is denied in production.
- `will-attach-webview` blocked.
- A restrictive Content Security Policy in `index.html` (local assets only; Vite HMR websocket allowed on localhost:5173 and 127.0.0.1:5173).
- ShopLedger desktop application shell using the agreed neutral/blue design system, with a dashboard layout and sample display data.
- App version displayed through the preload API.

## Important scope note

This milestone is a working UI shell only. The figures and products shown are demonstration data held in the renderer. They are not persisted and must not be used for real shop transactions. SQLite, login, product CRUD, sales and GST calculations arrive in later milestones.

## Requirements

- Node.js and npm installed.
- Dependencies from the existing project retained where possible.
- Electron 30.5.1 runtime installed as documented in the project setup notes.

## Install and run

From the project root:

```bash
npm install
npm run dev
```

Close the app and dev server with `Ctrl+C` in the terminal.

## Verify

```bash
npx tsc --noEmit
npm run lint
npx vite build
```

Then launch with `npm run dev` and confirm:

1. ShopLedger desktop window opens.
2. The Dashboard shell renders (not the Vite starter screen).
3. `Ctrl+Shift+I` opens DevTools. In Console, enter `typeof window.shopLedger.getAppVersion` and expect `function`.
4. In Console, enter `window.shopLedger.getAppVersion()` and expect a fulfilled Promise containing `0.0.0`.
5. No Electron missing-CSP warning appears. Vite's dev websocket must remain connected for hot reload.

## Replace the existing project safely

Extract this ZIP so that its `shopledger-milestone-02/` folder is visible, then copy its contents over `~/Projects/p2-ShopLedger/`. Do not delete or replace the existing `.git/` directory, `node_modules/`, local Electron runtime cache, `.backup/`, or local databases. This ZIP intentionally excludes them.

Example after extraction (adjust the extraction folder if needed):

```bash
cd ~/Projects/p2-ShopLedger
cp -a /path/to/shopledger-milestone-02/. .
```

Review `git status` before committing.

## Commit after tests pass

```bash
git add README.md index.html electron/main.ts electron/preload.ts electron/electron-env.d.ts src/App.tsx src/App.css src/index.css src/main.tsx docs/shopledger_design_system.md
git diff --cached --check
git commit -m "feat: add ShopLedger shell and harden Electron security"
git push origin main
```

Do not commit until the tests pass on your machine. Keep `.git/` intact so your current repository history and remote remain connected.
