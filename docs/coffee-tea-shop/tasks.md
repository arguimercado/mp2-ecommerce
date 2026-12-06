# Coffee & Tea Shop (MP2) — Tasks

Spec: ./spec.md · Plan: ./plan.md · Last updated: 2026-12-06

Tags: `[INFRA]` setup/tooling · `[BE]` types, data, logic, store (no backend in this project) · `[UI]` pages/components · `[TEST]` · `[DOCS]` · `[P]` = can run in parallel with the previous task.
Every task is one commit. A task is "done" only when `npm run typecheck`, `npm run lint` and `npm test` all pass.

## Setup
- [x] **T00** [INFRA] `git init`, `.gitignore` check (node_modules, dist, .env*), initial commit of the existing scaffold
      Done when: `git log` shows the baseline commit.
      Note: repo initialised on `main`; `.gitignore` gained `.env`, `.env.*` (keeps `.env.example`) and `.vercel`.
- [x] **T01** [INFRA] Turn on `"strict": true` in `tsconfig.app.json`; set `@typescript-eslint/no-explicit-any: 'error'` explicitly; add scripts `typecheck` (`tsc -b --noEmit`) and `check:any` (grep for `: any`/`as any`/`<any>` in `src`, failing on any match)
      Done when: all three commands pass on the existing code.
      Note: strict on in both tsconfigs; also `ban-ts-comment: error`. `check:any` is `scripts/check-any.mjs` (Node, cross-platform instead of grep; also flags `@ts-ignore`/`@ts-nocheck`), verified with a failing probe. `typecheck` is `tsc -b` (both projects are already `noEmit`). Removed the unused `navLinkClass`/`cn` from RootLayout, which was failing tsc and lint.
- [x] **T02** [INFRA] Install Vitest, jsdom and Testing Library (react, user-event, jest-dom); add the `test` config in `vite.config.ts`, `src/test/setup.ts` and the `test` script; write a smoke test
      Done when: `npm test` runs and passes.
      Note: Vitest 5.1.2 (supports Vite 8), globals off, so setup.ts runs RTL `cleanup()` + `localStorage.clear()` after each test. Scripts `test` / `test:watch`. `src/test/smoke.test.tsx` passes (2 tests). Replaced `__dirname` with `import.meta.dirname` in vite.config.ts (Vite warning).
- [x] **T03** [INFRA] [P] Install `zustand`; add shadcn components `input select toggle-group sonner separator alert` through the CLI
      Done when: the build passes and the new files are in `src/components/ui/`.
      Note: zustand 5.1.0. CLI generated input, select, toggle, toggle-group, sonner, separator, alert, and pulled in `sonner`. `next-themes` (also added by the CLI) was removed as it is not in the plan; `ui/sonner.tsx` no longer calls `useTheme` and uses Sonner's default light theme, matching the app (no `.dark` class is ever applied).

## Types, data & pure logic
- [x] **T04** [BE] Add `src/types/{product,cart,listing}.ts` with the interfaces, unions, `CATEGORY_LABELS`, `MAX_QUANTITY_PER_LINE` and `isBeverage` — covers BR-01, BR-02, BR-12
      Done when: the files compile; `types.test: isBeverage narrows correctly` passes.
      Note: src/types/{product,cart,listing}.ts + types.test.ts (4 tests). Also added CATEGORIES, MIN_QUANTITY_PER_LINE, PersistedCart, SORT_OPTIONS/SORT_LABELS, MAX_SEARCH_LENGTH, DEFAULT_LISTING_PARAMS as single sources for later tasks.
- [x] **T05** [BE] Rewrite `src/data/products.ts`: 15–18 products (≥3 coffee, ≥3 tea, ≥3 equipment; at least 2 out of stock overall), PHP prices, `getProducts()`, `getProductById(id)` — depends on T04 — covers BR-01, BR-02
      Done when: `products.test` (unique ids, counts, beverage fields present) passes.
      Note: 16 products (6 coffee, 5 tea, 5 equipment; 3 out of stock), seeded picsum images via one image() helper. Added sync findProduct()/getCatalogue() for the cart (BR-15). products.test.ts (8 tests). ProductList now imports Product from @/types and shows CATEGORY_LABELS/imageAlt so it still compiles.
- [x] **T06** [BE] [P] `src/lib/format.ts` `formatPrice` (en-PH / PHP) — covers BR-03, AC-01
      Done when: `format.test` passes for 450, 1300, 1780 and 0.5.
      Note: src/lib/format.ts (module-level en-PH/PHP Intl formatter, fixed 2 decimals) + format.test.ts (7 tests).
- [x] **T07** [BE] `src/lib/listing.ts`: `parseListingParams`, `toSearchParams`, `applyListing` — depends on T04 — covers BR-04 to BR-08, AC-03 to AC-07
      Done when: `listing.test` covers filter, trimmed/case-insensitive search, AND-combination, all 4 sorts with a stable tie, invalid params falling back, the 100-character cap and the round-trip.
      Note: src/lib/listing.ts + listing.test.ts (15 tests). URL keys category/q/sort. Query kept as typed (capped at 100) and trimmed only when matching, so the search box can hold spaces mid-typing; plan said 'trimmed' on parse, behaviour per BR-05 is unchanged. Added hasActiveFilters() for the Clear filters action (T15).
- [x] **T08** [BE] `src/lib/cart.ts`: `addLine`, `setLineQuantity`, `removeLine`, `summarize`, `sanitizeLines`, `isPersistedCart` — depends on T04, T05 — covers BR-10 to BR-13, BR-15, BR-16, AC-10, AC-12, AC-14, AC-16
      Done when: `cart.test` passes, including 650×2 + 480×1 = 1780 / 3 items and the corrupt, unknown and out-of-stock inputs.
      Note: src/lib/cart.ts + cart.test.ts (26 tests). Functions take a ProductLookup (id → Product|null) instead of a catalogue array, so tests use fixtures. sanitizeLines takes already-guarded CartLine[] (isPersistedCart runs first); added clampQuantity helper.
- [x] **T09** [BE] [P] `src/lib/order.ts` `createOrderReference` — covers BR-18
      Done when: `order.test` (format `BL-XXXXXX`, unique across 1,000 calls with a shared set) passes.
      Note: src/lib/order.ts + order.test.ts (3 tests). Random source injectable (defaults to Math.random) so the collision-retry path is tested deterministically.

## State
- [x] **T10** [BE] `src/store/cart.ts`: `useCartStore` with `persist` (key `brew-leaf-cart`, v1, `partialize`, validating `merge`), actions `addItem/increment/decrement/remove/checkout/clear`, and selector hooks `useCartItemCount` and `useCartSummary` — depends on T08, T09 — covers BR-11 to BR-18, AC-15, AC-16, AC-18
      Done when: `cartStore.test` passes: rehydrate from localStorage, corrupt data gives an empty cart, checkout on an empty cart returns `null`, checkout clears the lines, and the store works when localStorage throws.
      Note: src/store/cart.ts + cart.test.ts (19 tests). Hydration is synchronous (localStorage), so no empty-cart flash. Added a never-throwing localStorage wrapper (Zustand lets setItem errors escape from actions), and migrate() → empty cart so older formats are discarded without console.error. restoreCart() is the validating merge. Hooks: useCartItemCount, useCartSummary (memoised on lines).

## UI
- [x] **T11** [UI] Shared components: `Price`, `ProductImage` (onError placeholder), `EmptyState`, `QuantityStepper` — depends on T06
      Done when: `ProductImage.test: falls back on error` passes.
      Note: components Price, ProductImage (placeholder keeps alt + size; retries on new src without an effect), EmptyState (Card-based, optional h1), QuantityStepper (decrease disabled at 1, increase stays enabled at 10). lib/tap-target.ts holds the 44 px mobile min-size classes (radix-nova controls are 28–36 px). Tests: ProductImage (3), QuantityStepper (2).
- [x] **T12** [UI] `AddToCartButton` (store + Sonner toasts for added / limit-reached; disabled when out of stock) and `CartBadge` — depends on T10, T11 — covers AC-02, AC-10, AC-11, AC-12
      Done when: `AddToCartButton.test` passes.
      Note: AddToCartButton (visible 'Add to cart' + sr-only product name, so voice-control labels match), CartBadge (count in aria-label 'Cart, N items'; Badge hidden at 0). Toast wording centralised in components/cart-feedback.ts (notifyAddResult, LIMIT_MESSAGE, cartLabel). AddToCartButton.test.tsx (6 tests, real Toaster).
- [x] **T13** [UI] `RootLayout`: "Brew & Leaf" brand, `CartBadge` with the aria-label, `<Toaster />`, responsive header; `NotFound` route — depends on T12 — covers AC-10, AC-18, BR-14
      Done when: `RootLayout.test: badge hidden at 0, shows N` passes.
      Note: RootLayout: 'Brew & Leaf' brand → /products, sticky header, CartBadge in a nav, skip-to-content link, <Toaster position=bottom-center/>. NotFound page (EmptyState h1 + Browse products) wired as the '*' route now (replaces the inline-styled <p>, which T18 also lists). RootLayout.test.tsx (4 tests).
- [x] **T14** [UI] `ProductCard` + `ListingToolbar` (ToggleGroup, Input, Select) — depends on T07, T12
      Done when: the components render in isolation; the build passes.
      Note: ProductCard (title link carries ProductLinkState {listingSearch} so the detail page's Back link restores filters; image link aria-hidden duplicate) and ListingToolbar (search Input, single ToggleGroup in its own horizontal scroll strip, Select with popper content; all 44 px on mobile). lib/listing gained exported isCategoryFilter/isSortOption and readListingSearch (+2 tests).
- [x] **T15** [UI] `ProductList` page: URL-driven params, typed loader data, responsive grid (1/2/3/4 columns), empty results + Clear filters, each card links to the detail page — depends on T14 — covers AC-01 to AC-07, AC-20
      Done when: `ProductList.test` passes (render, out-of-stock, Tea filter, empty + clear, restore from URL).
      Note: ProductList: typed useLoaderData<typeof loader>, URL-driven params (setSearchParams replace), result count (role=status), 1/2/3/4-column grid, empty results + Clear filters. Fixes found by tests: (1) list loader now has shouldRevalidate=false for query-only changes, otherwise each keystroke waited on a loader navigation and typed characters were dropped; (2) card image link no longer aria-hidden, so its alt text is exposed. router.tsx now exports `routes` (used by src/test/render-route.tsx). ProductList.test.tsx (11 tests).
- [x] **T16** [UI] `ProductDetail` page + `productDetailLoader` (null → not-found Alert), beverage-only fields, "Back to products" link, two-column/stacked layout — depends on T12 — covers AC-07, AC-08, AC-09
      Done when: `ProductDetail.test` passes (beverage, equipment, unknown id).
      Note: ProductDetail + productDetailLoader (null → EmptyState 'Product not found' h1). Two-column from md, stacked on mobile; In stock / Out of stock badge text; origin + tasting notes only when isBeverage. 'Back to products' uses readListingSearch(location.state) to restore filters. Detail route registered here (needed for route tests). Product grid now aria-label='Products' (fixes T15 test picking up the tasting-notes list). ProductDetail.test.tsx (7 tests).
- [x] **T17** [UI] `CartPage`: lines with `QuantityStepper` + Remove, summary card, empty state, Place order → `OrderConfirmation` view — depends on T10, T11 — covers AC-12, AC-13, AC-14, AC-17, AC-18
      Done when: `CartPage.test` passes (totals, the limit, decrease disabled at 1, remove, empty state, checkout, double checkout).
      Note: CartPage (line cards with QuantityStepper, line total, Remove [aria-label 'Remove <name>']; summary card with items, subtotal, Place order; empty state) and OrderConfirmation (reference, items, subtotal; focus moves to its h1). Increment toasts only on limit/unavailable. Cart route registered here (needed for route tests). CartPage.test.tsx (8 tests incl. same-tick double click).
- [x] **T18** [UI] Register the detail and cart routes in `router.tsx`; remove the inline-styled 404 element in favour of `NotFound` — depends on T13, T15–T17
      Done when: `router.test: each path renders its page` passes.
      Note: Detail and cart routes were registered in T16/T17 and the inline 404 replaced in T13; this task adds router.test.tsx (7 tests: /, /products, detail, unknown product, /cart, unknown path, shared layout) and HydrateFallback: AppLoading on the root route (React Router otherwise warns and renders nothing while first-load loaders run). A console-warning test for that was dropped: it passed even without the fallback (the warning isn't emitted under Vitest). Build: 521 kB JS / 167 kB gzip — over Vite's 500 kB notice, within the spec's load target; no code-splitting (not in plan).

## Verification
- [x] **T19** [TEST] Manual responsive and a11y pass at 360, 768, 1440 px on all pages: no horizontal scroll, tap targets ≥ 44 px, keyboard-only flow listing → detail → cart → order, visible focus; fix any findings — covers AC-19, AC-20
      Done when: the checklist is ticked in the README "Testing" section.
      Note: Automated pass in real Chrome (Playwright, scratchpad script) over 9 page states × 360/768/1440 px: no horizontal scroll; grid 1/2/4 columns; 0 console errors/warnings; keyboard-only flow skip link → product → add → cart → increase → place order works at 1440 and 360 with visible focus, focus lands on 'Order placed'. Fixed: product-name links on cards and cart lines were 18–21 px tall on mobile (now min 44 px). Visual review: random picsum photos (lion, concert…) replaced with generated themed SVG illustrations (lib/placeholder-image.ts + test), matching the spec's 'generated placeholders' default; plan.md risk note updated. Results go into the README Testing section in T22.

## Delivery
- [x] **T20** [INFRA] Add `vercel.json` with an SPA rewrite (`/(.*)` → `/index.html`); `npm run build && npm run preview` deep-link check
      Done when: opening `/products/<id>` directly in preview works.
      Note: vercel.json = Vercel's documented Vite SPA rewrite (/(.*) → /index.html; static assets are served before rewrites). Preview check in Chrome: direct loads of /products/sagada-heirloom, /products?category=tea&q=green, /cart and an unknown path all render their page; refreshing /cart keeps the cart (AC-15). Note: vite preview already falls back to index.html, so the rewrite itself is only proven on Vercel (T24).
- [x] **T21** [DOCS] Take screenshots (listing, detail, cart, confirmation; desktop + mobile) into `docs/screenshots/`
      Done when: 6–8 PNGs are committed.
      Note: 8 PNGs in docs/screenshots/: listing, detail, cart, confirmation × desktop (1440×900) and mobile (390 px @2x, full page). Captured from the production build with Playwright + Chrome; ~1.4 MB total.
- [x] **T22** [DOCS] Rewrite `README.md`: overview, tech stack, features, setup (`npm install`, `npm run dev`, `npm test`, `npm run build`), project structure, screenshots, Definition of Done checklist, testing notes — depends on T21
      Done when: a fresh clone following the README runs the app.
      Note: README rewritten for graders: overview, features, stack, setup (Node 22.12+ because Vitest requires it), scripts, 8 screenshots, structure, design notes, Testing (incl. T19 checklist), DoD checklist (Vercel item open until T24). Verified by a fresh `git clone` → npm ci → build, test (139), lint, check:any, and `vite` dev server serving /products. Not-found screens use the EmptyState card, so shadcn Alert (installed in T03) is unused and not claimed.
- [x] **T23** [INFRA] Create the GitHub repo, push `main`
      Done when: the repo is public and the README renders with images.
      Note: Pushed main to https://github.com/arguimercado/mp2-ecommerce (empty repo created by the owner; gh CLI not installed). README restructured to the MP2 template and author added before the push.
- [ ] **T24** [INFRA] (Stretch) Import into Vercel, deploy, add the live URL to the README, push — depends on T20, T23
      Done when: the live URL loads all 3 pages, including direct deep links and a refresh on `/cart`.
- [ ] **T25** [TEST] Final Definition of Done audit: run `typecheck`, `lint`, `check:any`, `test`, `build`; tick every box in spec.md's DoD checklist
      Done when: every box is a genuine "yes".
