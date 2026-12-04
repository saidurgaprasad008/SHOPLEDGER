---
name: "ShopLedger"
description: "Offline-first desktop POS and inventory management design system for small Indian retail shops."
---

## Overview

ShopLedger is a desktop retail management and point-of-sale application built for small Indian shops. The visual language is calm, crisp, and operational: a fixed dark `#111827` navigation rail anchors a light `#F3F4F6` workspace populated with clean `#FFFFFF` cards, tabular Indian Rupee figures, and focused `#2563EB` primary actions.

The system balances two distinct densities: an airy, scannable Dashboard for daily business oversight, and a dense, keyboard-friendly 60/40 POS / Billing workspace engineered for fast barcode scanning and checkout.

## Colors

The palette preserves ShopLedger's exact brand, surface, and semantic hex values while providing high-contrast container tints for status pills and active states.

- **Sidebar & Primary Ink (`#111827`):** Anchors the fixed 240px left navigation rail and serves as the primary text color on light surfaces.
- **Workspace & Cards (`#F3F4F6` / `#FFFFFF`):** Soft neutral workspace background paired with pure white cards, tables, and panels separated by `#E5E7EB` hairlines.
- **Primary Action (`#2563EB` / `#1E40AF`):** Drives primary buttons, links, active sidebar items, and focused scanner inputs, darkening to `#1E40AF` on hover/pressed states and section headings.
- **Semantic States:** `#15803D` (paid, in-stock, completed), `#B45309` (low-stock, pending), and `#DC2626` (errors, out-of-stock, returns, delete). Never use decorative gradients or emojis.

```yaml
colors:
  primary: "#2563EB"
  on-primary: "#FFFFFF"
  primary-hover: "#1E40AF"
  on-primary-hover: "#FFFFFF"
  primary-container: "#EEF0FF"
  on-primary-container: "#002A78"
  sidebar: "#111827"
  on-sidebar: "#FFFFFF"
  sidebar-muted: "#C0C6DB"
  surface: "#F3F4F6"
  on-surface: "#111827"
  surface-card: "#FFFFFF"
  on-surface-card: "#111827"
  on-surface-muted: "#4B5563"
  outline: "#E5E7EB"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#F6FFF2"
  on-success-container: "#003916"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FFEDE5"
  on-warning-container: "#532200"
  error: "#DC2626"
  on-error: "#FFFFFF"
  error-container: "#FFEDEA"
  on-error-container: "#690005"
```

## Typography

ShopLedger uses **Inter** exclusively across all headings, labels, body copy, and tabular data. All prices, quantities (up to 3 decimal places), timestamps, and table columns must apply `tabular-nums` (`font-variant-numeric: tabular-nums`) so numbers align cleanly down columns.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
```

## Layout & Spacing

Designed for desktop viewports (**1366×768** and **1920×1080**). A fixed `240px` dark sidebar (`#111827`) sits on the left, while the main workspace occupies the remaining fluid width on `#F3F4F6`.

- **Dashboard Density:** Airy `24px` outer padding and `20px–24px` grid gaps so key KPIs, charts, recent sales, and low-stock alerts fit comfortably at 1366×768 without excessive scrolling.
- **POS / Billing Density:** Compact `16px` padding and a 60% / 40% two-column split separated by a `1px` `#E5E7EB` vertical divider, maximizing visible product rows and cart items with large click targets.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 20px
  gutter-xl: 24px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on crisp `1px solid #E5E7EB` borders and very soft shadows (`0 1px 2px rgba(17, 24, 39, 0.04)`). Heavy drop shadows and decorative gradients are strictly forbidden.

**Optional Liquid Glass:** Used sparingly (at most 2–3 elements per screen) with translucent white (`55–70%` opacity), strong backdrop blur, a `1px` bright edge highlight, soft shadow, and a faint `#2563EB` tint behind the element. Allowed only on the floating search bar, modal dialogs, toast notifications, one dashboard top summary card, and the sidebar user chip. Never apply glass to tables, forms, POS cart, financial totals, invoices, reports, or charts. Always support a solid white card with `#E5E7EB` border as a fallback.

## Shapes

Cards and panels use generous `16px–20px` rounded corners, while inputs, buttons, filter chips, and compact table rows use tighter `8px–10px` corners. Status pills, circular icon buttons, and user avatars use `9999px`.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 10px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel immediate and desktop-native. Hover, focus, and active button transitions resolve within `100ms`, while modal overlays enter over `180ms` with ease-out deceleration.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

Copy is plain, operational, and tailored to Indian retail shopkeepers and cashiers.

- **Currency & Numbers:** Format all money with the Indian Rupee symbol `₹` and Indian digit grouping (e.g., `₹24,850`, `₹1,24,500`). Format loose-weight quantities to three decimal places (`3.000 kg`, `48.000 kg`).
- **Taxes:** Prices include GST; display clear `Taxable Amount`, `CGST`, `SGST`, and `Grand Total` breakdowns.
- **Data Realism:** Use generic Indian retail product names (`Rice 1 kg`, `Toor Dal 1 kg`, `Sunflower Oil 1 L`, `Bath Soap`, `Tea Powder 250 g`, `Biscuits Pack`) with no real brands, real people's names, or phone numbers.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
