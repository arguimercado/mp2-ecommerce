# Coffee & Tea Shop (MP2) — Technical Plan

Status: Approved (2026-12-06)   ·   Spec: ./spec.md   ·   Last updated: 2026-12-06

> The SDD plan template is written for .NET/EF Core. This is a front-end-only React app, so the sections are adapted:
> "Domain Model" → TypeScript types, "Persistence" → browser storage for the cart, "Application Layer" → pure functions + Zustand store, "API" → routes and loaders.

## Approach
Build on the existing Vite + React 19 + React Router 7 (data router) + Tailwind 4 + shadcn/ui (radix-nova) scaffold. Do not restart it.

- **Catalogue** is a typed, bundled module (`src/data/`) exposed through async functions. Route loaders already use this pattern, so swapping in a real API later only touches the data module.
- **Business logic lives in pure, framework-free functions** (`src/lib/`): money formatting, filtering/searching/sorting, cart totals, order references. They are easy to unit-test and the components stay thin.
- **Cart state** is one Zustand store using the `persist` middleware (localStorage). The store holds only `{ productId, quantity }` lines. Prices and totals are always worked out from the current catalogue (BR-15). A custom `merge` validates the saved data and drops bad or stale lines when the page loads (BR-16).
- **Listing view settings** (category, search, sort) are kept in the URL query string, not in the store, so reload, Back and sharing a link all work (BR-08).
- **Mock checkout** runs inside the cart page (no fourth page). The page switches to a confirmation view held in local component state.
- **Types first:** `Product` is a discriminated union, so equipment can never carry origin or tasting notes (BR-02, AC-09). The compiler enforces this, not a runtime check.
- **Branding:** the header title changes from "Ecom" to **"Brew & Leaf"**.

## Affected Projects & Files
| Area | New / changed files | Purpose |
|------|---------------------|---------|
| Config | `tsconfig.app.json` (changed) | Add `"strict": true` (it is currently missing) |
| Config | `eslint.config.js` (changed) | Make `@typescript-eslint/no-explicit-any` an explicit `error`; add a test-files block |
| Config | `vite.config.ts` (changed), `src/test/setup.ts` (new) | Vitest + jsdom + Testing Library setup |
| Config | `package.json` (changed) | Dependencies `zustand`; dev dependencies `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`; scripts `test`, `typecheck`, `check:any` |
| Config | `vercel.json` (new) | SPA rewrite so deep links like `/products/x` don't return 404 |
| Types | `src/types/product.ts`, `src/types/cart.ts`, `src/types/listing.ts` (new) | All core interfaces |
| Data | `src/data/products.ts` (rewritten) | 15–18 coffee/tea/equipment products + `getProducts`, `getProductById` |
| Logic | `src/lib/format.ts`, `src/lib/listing.ts`, `src/lib/cart.ts`, `src/lib/order.ts` (new) | Pure business rules |
| State | `src/store/cart.ts` (new) | Zustand cart store with persistence |
| UI kit | `src/components/ui/{input,select,toggle-group,sonner,separator,alert}.tsx` (generated) | Added through the shadcn CLI |
| Components | `src/components/ProductCard.tsx`, `ProductImage.tsx`, `AddToCartButton.tsx`, `QuantityStepper.tsx`, `CartBadge.tsx`, `ListingToolbar.tsx`, `EmptyState.tsx`, `Price.tsx` (new) | Shared building blocks |
| Routes | `src/router.tsx` (changed) | Add the detail and cart routes and a typed not-found page |
| Routes | `src/routes/RootLayout.tsx` (changed) | Brand, cart count badge, `<Toaster />` |
| Routes | `src/routes/list/ProductList.tsx`, `loader.ts` (changed) | Toolbar, URL-driven filter/search/sort, empty-results state |
| Routes | `src/routes/detail/ProductDetail.tsx`, `loader.ts` (new) | Detail page + not-found |
| Routes | `src/routes/cart/CartPage.tsx`, `OrderConfirmation.tsx` (new) | Cart lines, summary, checkout, confirmation |
| Routes | `src/routes/NotFound.tsx` (new) | Catch-all page |
| Docs | `README.md` (rewritten), `docs/screenshots/*.png` (new) | Setup steps, screenshots, live URL |

## Domain Model (TypeScript types)
All in `src/types/`. Every core data shape is an `interface` (or a union of interfaces). No `any`; values whose shape isn't known yet (such as the saved cart) are `unknown` and narrowed with type guards.

```ts
// product.ts
export type Category = 'coffee' | 'tea' | 'equipment'           // BR-01 (labels: Coffee, Tea, Brewing Equipment)
export const CATEGORY_LABELS: Record<Category, string>

interface ProductBase {
  id: string            // URL-safe slug, unique — BR-02
  name: string
  price: number         // PHP, major units (e.g. 450) — BR-03
  image: string
  imageAlt: string
  shortDescription: string
  description: string
  packSize: string      // "250 g", "1 unit"
  inStock: boolean
}
export interface BeverageProduct extends ProductBase {
  category: 'coffee' | 'tea'
  origin: string
  tastingNotes: string[]   // BR-02
}
export interface EquipmentProduct extends ProductBase {
  category: 'equipment'    // no origin / tastingNotes — AC-09 enforced by the type
}
export type Product = BeverageProduct | EquipmentProduct
export function isBeverage(p: Product): p is BeverageProduct

// cart.ts
export interface CartLine { productId: string; quantity: number }               // 1..10 — BR-12
export interface CartLineView { product: Product; quantity: number; lineTotal: number }
export interface CartSummary { lines: CartLineView[]; itemCount: number; subtotal: number }  // BR-13
export type AddToCartResult = 'added' | 'limit-reached' | 'unavailable'          // BR-10, BR-12
export interface OrderConfirmation { reference: string; itemCount: number; subtotal: number } // BR-18
export const MAX_QUANTITY_PER_LINE = 10

// listing.ts
export type CategoryFilter = Category | 'all'                                   // BR-04
export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc'  // BR-07
export interface ListingParams { category: CategoryFilter; query: string; sort: SortOption }
```

**Invariants and the rules they enforce**
- Product ids are unique and every category has at least 3 products (BR-01). A unit test checks the catalogue data.
- Cart quantities always stay within 1–10. The store actions clamp and report the result instead of throwing (BR-12).
- A product appears at most once in the cart (BR-11).

## Persistence (browser storage, in place of EF Core)
- Zustand `persist` middleware, storage key **`brew-leaf-cart`**, `version: 1`, default `localStorage` through `createJSONStorage`.
- `partialize: (s) => ({ lines: s.lines })`. Only product ids and quantities are saved, never prices (BR-15).
- **`merge(persisted: unknown, current)`**: runs `isPersistedCart(persisted)` (a type guard: an object holding a `lines` array of `{ productId: string, quantity: integer }`). If the check fails, the cart starts empty. If it passes, `sanitizeLines()` drops lines whose product is missing or out of stock, clamps quantity to 1–10 and merges duplicates (BR-16, edge cases).
- **Storage blocked:** `createJSONStorage` returns no storage when `localStorage` can't be accessed. The store then works in memory for the visit only (edge case). A test covers this.
- No migrations or seeding. The catalogue ships with the app.

## Application Layer (pure functions + store)
**`src/lib/format.ts`**
- `formatPrice(n)`: `Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })`, which gives `₱1,780.00` (BR-03).

**`src/lib/listing.ts`**
- `parseListingParams(URLSearchParams): ListingParams`: unknown values fall back to the defaults (`all` / `''` / `featured`), and the query is trimmed and cut to 100 characters (edge cases).
- `toSearchParams(ListingParams)`: leaves out default values so URLs stay clean.
- `applyListing(products, params)`: filter by category AND case-insensitive name `includes` (BR-05, BR-06), then a **stable** sort (`Array.prototype.sort` is stable in ES2019+) on a copy (BR-07).

**`src/lib/cart.ts`**
- `addLine(lines, product)`: returns `{ lines, result: AddToCartResult }` (BR-10, BR-11, BR-12).
- `setLineQuantity(lines, productId, qty)`: clamped to 1–10.
- `removeLine(lines, productId)`.
- `summarize(lines, catalogue)`: returns a `CartSummary` using current catalogue prices (BR-13, BR-15).
- `sanitizeLines(unknownLines, catalogue)` (BR-16).
- `isPersistedCart(value: unknown): value is { lines: CartLine[] }`.

**`src/lib/order.ts`**
- `createOrderReference(issued: Set<string>)`: `BL-` plus 6 uppercase base-36 characters, retried until it is unique within the session. It does not encode a date (BR-18).

**`src/store/cart.ts`**: `useCartStore`
- State: `lines: CartLine[]`.
- Actions: `addItem(product): AddToCartResult`, `increment(id): AddToCartResult`, `decrement(id)`, `remove(id)`, `checkout(): OrderConfirmation | null`, `clear()`.
- `checkout()` returns `null` when the cart is empty. A second fast click therefore does nothing (BR-17, edge case).
- Selector hooks: `useCartItemCount()` and `useCartSummary()`. They select `lines`, then derive the summary with `useMemo`, so no new object is created on every render.

**User messages (toasts through shadcn Sonner)**
| Result | Message |
|--------|---------|
| `added` | "Added {name} to cart" |
| `limit-reached` | "You can add up to 10 of each item." |
| `unavailable` | Not reachable: the button is disabled |

## API → Routes & Loaders
| Path | Loader | Returns | Covers |
|------|--------|---------|--------|
| `/` | none | Redirects to `/products` (existing) | — |
| `/products?category&q&sort` | `productListLoader` | `{ products: Product[] }` | AC-01–07 |
| `/products/:productId` | `productDetailLoader` | `{ product: Product \| null }` (null means the page renders "Product not found", no thrown error) | AC-08, AC-09, edge case |
| `/cart` | none (reads the store) | — | AC-10–18 |
| `*` | none | `NotFound` page with a link to `/products` | edge case |

Loaders are typed through `useLoaderData<typeof loader>()`, which replaces the current `as` cast.
Filter, search and sort read and write the URL through `useSearchParams`. Typing in the search box uses `{ replace: true }` so each keystroke doesn't add a history entry.

## UI Contract
**Shared**
- `Price` renders `formatPrice`.
- `ProductImage` uses `onError`: it switches to a neutral placeholder with the same aspect ratio and keeps the alt text (edge case).
- `AddToCartButton` calls the store and shows a toast based on the result. It is disabled when out of stock (AC-02, AC-11, AC-12).
- **Header:** the cart icon shows a `Badge` with the item count, hidden when 0. Its `aria-label` is "Cart, N items", so the count is not conveyed by colour alone (AC-10, AC-18).

**Listing**
- Category: `ToggleGroup` (single). It scrolls horizontally inside its own container on narrow screens, never the page.
- Search: `Input` with `maxLength={100}`.
- Sort: `Select`.
- Card grid: 1 column under 640 px, 2 columns from 640 px, 3 columns from 1024 px, 4 columns from 1280 px (AC-20).
- Empty results: "No products match your filters" with a "Clear filters" button (edge case, AC-05).
- Out-of-stock: a `Badge` with the "Out of stock" text, not only a colour (AC-02).

**Detail**
- Two-column layout on desktop, stacked on mobile.
- Shows origin and tasting notes only when `isBeverage(product)` is true (AC-08, AC-09).
- "Back to products" link. Browser Back restores the listing state from the URL (AC-07).
- Not found: an `Alert` with a link to the listing.

**Cart**
- Lines use `Card` plus `QuantityStepper`. Decrease is disabled at 1, increase shows the limit toast at 10, and Remove is a separate button (AC-12, AC-13).
- Summary card: item count, subtotal and a "Place order" button (AC-14, AC-17).
- Empty cart: `EmptyState` with a link to the products page.
- After checkout: the `OrderConfirmation` view (reference, items, subtotal) with a "Continue shopping" button (AC-18).

**Responsive and accessible**
- Every interactive control gets `min-h-11` / `min-w-11` (44 px) where the radix-nova default is smaller (AC-19).
- Focus rings come from shadcn defaults.
- Every image has `imageAlt`.

## Testing Strategy
Tools: **Vitest + jsdom + Testing Library**. Route tests render the real route objects through `createMemoryRouter`. The store is reset in `beforeEach` with `useCartStore.setState({ lines: [] })` and `localStorage.clear()`.

| AC | Type | Test name |
|----|------|-----------|
| AC-01 | unit + component | `format.test: formats 450 as ₱450.00 and 1780 as ₱1,780.00`; `ProductList.test: renders a card per product with name, category, pack size, price` |
| AC-02 | component | `ProductList.test: out-of-stock card shows badge and disabled add button` |
| AC-03 | unit + component | `listing.test: filters by category`; `ProductList.test: selecting Tea shows only tea` |
| AC-04 | unit | `listing.test: search trims and ignores case` |
| AC-05 | unit + component | `listing.test: category AND search`; `ProductList.test: shows empty state and Clear filters resets` |
| AC-06 | unit | `listing.test: price-asc sort is stable for equal prices` |
| AC-07 | unit + component | `listing.test: params round-trip and invalid values fall back`; `ProductList.test: state restored from URL` |
| AC-08 | component | `ProductDetail.test: beverage shows origin and tasting notes` |
| AC-09 | component (+ compile-time) | `ProductDetail.test: equipment shows no origin or tasting notes` |
| AC-10 | unit + component | `cart.test: adding same product twice gives one line qty 2`; `RootLayout.test: badge shows item count` |
| AC-11 | component | `AddToCartButton.test: shows toast and stays on page` |
| AC-12 | unit + component | `cart.test: quantity capped at 10 returns limit-reached`; `CartPage.test: limit message shown` |
| AC-13 | component | `CartPage.test: decrease disabled at 1; Remove removes line` |
| AC-14 | unit + component | `cart.test: summarize 650×2 + 480×1 = 1780, 3 items`; `CartPage.test: shows ₱1,300.00, ₱480.00, ₱1,780.00` |
| AC-15 | unit | `cartStore.test: lines rehydrate from localStorage` |
| AC-16 | unit | `cartStore.test: unknown / out-of-stock / corrupt saved data is dropped` |
| AC-17 | component | `CartPage.test: empty cart shows empty state, no Place order` |
| AC-18 | unit + component | `order.test: references are unique`; `CartPage.test: checkout shows confirmation and empties cart`; `cart.test: checkout on empty cart returns null` |
| AC-19 | manual | DevTools at 360 px on every page: no horizontal scroll, tap targets ≥ 44 px (checklist in README) |
| AC-20 | manual | DevTools at 1440 px: grid shows ≥ 3 columns |
| BR-01 | unit | `products.test: ids unique, 3 categories, ≥3 each, 12–30 total, beverages have origin + notes` |
| No `any` | static | `npm run typecheck` (strict) + `npm run lint` (no-explicit-any) + `npm run check:any` (grep) |

## Risks, Rollout & Open Points
- **Risk: `strict` is currently off.** Turning it on may surface errors in the generated shadcn files. This is fixed in T01 before any new code is written.
- **Risk: radix-nova controls are compact** (often under 44 px). Mitigation: size utilities on mobile, checked in the AC-19 manual pass.
- **Risk: placeholder images.** ~~Seeded picsum URLs~~ (changed in T19: random stock photos such as a lion or a concert didn't fit the shop, and the spec default is *generated* placeholders). Products now use themed SVG illustrations from `src/lib/placeholder-image.ts` (beans / leaf / cup, per-product colours), inlined as data URIs so they need no network. The image is a single field per product, so real photos can replace them later in the data file only.
- **Risk: Vercel deep links** return 404 without an SPA rewrite. `vercel.json` handles this in T20.
- **Not a git repo yet.** T00 runs `git init` so every task can be its own commit, which also helps the grading.
- **Rollout:** local → GitHub (public repo) → Vercel (stretch). No environment variables or secrets are needed.
- **Open points carried from the spec (defaults applied):** 10-per-item limit; placeholder images; confirmation shown inside the cart page; Coffee & Tea assumed to differ from the capstone's category.
