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
