# Brew & Leaf — Coffee & Tea Shop

A front-end e-commerce store for specialty **coffee, tea and brewing equipment**, built with React, TypeScript, Zustand and shadcn/ui. Shoppers can browse, filter, search and sort the catalogue, read product details, manage a cart that survives a page refresh, and place a mock order.

> Mini Project 2 (MP2) — a standalone exercise in React + TypeScript + state management + a component library. Prices are in Philippine pesos (₱). There are no accounts and no real payments.

**Live demo:** _coming soon — will be added after the Vercel deploy_

![Product listing on desktop](docs/screenshots/listing-desktop.png)

## Features

- **Product listing** (`/products`):
  - Filter by category (Coffee, Tea, Brewing Equipment).
  - Search by name. Matching ignores letter case and surrounding spaces.
  - Sort by Featured, price (low to high or high to low) or name.
  - The filter, search and sort are kept in the URL, so refresh, the Back button and shared links all restore the same view.
- **Product detail** (`/products/:id`):
  - Description, pack size and stock status.
  - Origin and tasting notes for coffee and tea only.
  - "Back to products" returns to the same filtered list.
- **Cart** (`/cart`):
  - Change the quantity (1–10 per item) or remove an item.
  - Line totals, item count and subtotal.
  - A mock checkout shows an order reference such as `BL-7K2Q9X`.
- **Cart in the header:**
  - The live item count shows on every page.
  - The cart is saved in the browser and checked when it's restored: removed or out-of-stock products are dropped, and damaged data is discarded.
- **Responsive and accessible:**
  - Usable from 360 px up to large desktop widths.
  - On phones, buttons and links are at least 44 px so they're easy to tap.
  - You can shop from listing to placed order with the keyboard alone, with focus always visible.
  - A skip-to-content link, and alt text on every image.

## Tech stack

| Concern | Choice |
|---------|--------|
| Framework | React 19 + TypeScript (strict) on Vite |
| Routing | React Router 7 (data router with loaders) |
| Cart state | Zustand 5 with the `persist` middleware (localStorage) |
| UI | shadcn/ui (Radix-based components), Tailwind CSS 4, lucide icons, Sonner toasts |
| Tests | Vitest + jsdom + Testing Library |
| Hosting | Vercel |

## Getting started

**Prerequisites:** Node.js **22.12 or later** (required by Vitest; Vite alone needs 20.19 or later) and npm.

```bash
git clone <this-repo-url>
cd ecom
npm install
npm run dev
```

Open <http://localhost:5173>. The app redirects to `/products`.

### Scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the test suite once (`npm run test:watch` to watch) |
| `npm run lint` | ESLint (`no-explicit-any` is an error) |
| `npm run typecheck` | TypeScript in strict mode |
| `npm run check:any` | Fail if `any`, `@ts-ignore` or `@ts-nocheck` appears anywhere in `src/` |

No environment variables are needed. The catalogue ships with the app.

## Screenshots

| | Desktop | Mobile |
|---|---------|--------|
| Listing | ![Listing, desktop](docs/screenshots/listing-desktop.png) | ![Listing, mobile](docs/screenshots/listing-mobile.png) |
| Product detail | ![Detail, desktop](docs/screenshots/detail-desktop.png) | ![Detail, mobile](docs/screenshots/detail-mobile.png) |
| Cart | ![Cart, desktop](docs/screenshots/cart-desktop.png) | ![Cart, mobile](docs/screenshots/cart-mobile.png) |
| Order confirmation | ![Confirmation, desktop](docs/screenshots/confirmation-desktop.png) | ![Confirmation, mobile](docs/screenshots/confirmation-mobile.png) |

Product images are generated illustrations (beans, leaf or cup, with per-product colours) rather than photos.

## Project structure

```
src/
  types/        TypeScript interfaces: Product (Beverage | Equipment), CartLine, CartSummary, ListingParams, OrderConfirmation
  data/         bundled catalogue (16 products) + getProducts / getProductById
  lib/          pure business logic: price formatting, filter/search/sort, cart rules, order references, placeholder images
  store/        Zustand cart store (cart.ts) with validated persistence and selector hooks
  components/   app components (ProductCard, ListingToolbar, AddToCartButton, CartBadge, QuantityStepper, …)
    ui/         shadcn/ui components (generated with the shadcn CLI)
  routes/       one folder per page: list/, detail/, cart/ (+ RootLayout, NotFound)
  router.tsx    route table
docs/
  coffee-tea-shop/  spec.md, plan.md, tasks.md (spec-driven development)
  screenshots/      README images
```

### Design notes

- **No `any`.** Every core data shape is an interface in `src/types/`. `Product` is a union of a beverage type and an equipment type, so only coffee and tea can carry origin and tasting notes, and the compiler enforces this. Data read back from localStorage is typed `unknown` and checked with a type guard before use.
- **The cart stores only product IDs and quantities.** Prices and totals are always worked out from the current catalogue, so a price change can never leave a stale total in someone's saved cart.
- **Business rules are plain functions** in `src/lib/`, unit-tested separately from React. Components stay thin.

## Testing

**Automated:** 139 tests across 17 files:
- Unit tests for formatting, the listing logic, the cart rules and the cart store, including restoring the saved cart.
- Component tests.
- Route-level tests that render the real router for each page.

Run them with `npm test`.

**Manual responsive and accessibility pass:** in Chrome, at 360, 768 and 1440 px wide, on the listing (plain, filtered, no results), detail (coffee, equipment, missing product), cart (full and empty) and not-found pages:

- [x] No horizontal page scroll at any width
- [x] Listing grid: 1 column at 360 px, 2 at 768 px, 4 at 1440 px (at least 3 required on desktop)
- [x] Every interactive control is at least 44 × 44 px at 360 px
- [x] Keyboard only: skip link → product → Add to cart → cart → change quantity → Place order, with a visible focus ring at every step and focus moved to "Order placed"
- [x] No console errors or warnings
- [x] Direct links and refresh work (`/products/<id>`, `/cart`, unknown paths); the cart survives a refresh

## Definition of Done

- [x] **Typed interfaces:** every core data shape has a real TypeScript interface; zero `any` (enforced by strict `tsc`, ESLint and `npm run check:any`)
- [x] **Zustand cart state:** the cart is managed by the Zustand store in `src/store/cart.ts`
- [x] **3 pages:** product listing, product detail and cart all exist and work
- [x] **shadcn/ui:** Button, Card, Badge, Input, Select, ToggleGroup, Separator and Sonner; no unstyled browser controls
- [x] **Responsive:** usable on desktop and mobile widths (see Testing)
- [x] **Different domain from the capstone:** a coffee & tea shop
- [x] **GitHub repo with README:** setup instructions and screenshots are above
- [ ] **(Stretch) Deployed to Vercel:** live URL to be added above

## Deployment (Vercel)

`vercel.json` rewrites every route to `index.html`, so deep links such as `/products/sagada-heirloom` work. Import the repository in Vercel and keep the detected **Vite** settings (build: `npm run build`, output: `dist`). No environment variables are needed.
