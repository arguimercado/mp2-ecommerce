# Brew & Leaf — Coffee & Tea Shop (MP2)

A graded mini project: a front-end-only e-commerce store for specialty coffee, tea and brewing equipment. It has no backend, no accounts and no real payments.

- Spec (what & why): [docs/coffee-tea-shop/spec.md](docs/coffee-tea-shop/spec.md)
- Plan (how): [docs/coffee-tea-shop/plan.md](docs/coffee-tea-shop/plan.md)
- Tasks (order of work): [docs/coffee-tea-shop/tasks.md](docs/coffee-tea-shop/tasks.md)

Read the spec before changing behaviour. Reference rule and criteria IDs (BR-xx, AC-xx) in commits and tests.

## Non-negotiable requirements (graded)
1. **Typed interfaces, zero `any`.** Every core data shape (product, cart line, cart summary, listing params, order confirmation) is a real TypeScript `interface` (or a union of interfaces) in `src/types/`.
   - Never write `any`: no `: any`, `as any`, `<any>`, `any[]`, and no `// @ts-ignore` to dodge it.
   - Use `unknown` for data of unknown shape (for example the saved cart from localStorage) and narrow it with a type guard.
   - Don't silence the compiler with an `as` cast where a type guard or a generic works (for example use `useLoaderData<typeof loader>()`, not `useLoaderData() as …`).
2. **Zustand for cart state.** The cart lives only in the Zustand store at `src/store/cart.ts`. No React context, `useState` copies or prop-drilled cart arrays.
   - The store holds only `{ productId, quantity }` lines. Prices and totals are always worked out from the catalogue (BR-15).
   - The store is saved through the `persist` middleware, which validates the stored data in `merge` (BR-16).
   - Components read the cart through narrow selectors or hooks (`useCartItemCount`, `useCartSummary`), never the whole store.
3. **shadcn/ui for styling.** Build the UI from shadcn components in `src/components/ui/`, together with Tailwind utility classes.
   - Never ship a raw, unstyled `<button>`, `<input>`, `<select>` or similar.
   - Add missing components with `npx shadcn@latest add <name>`, not by hand-writing them.
   - Use the theme tokens (`bg-background`, `text-muted-foreground`, …) rather than hard-coded colours, and no inline `style={{}}`.
4. **Three working pages**, all reachable and functional:
   | Page | Route | File |
   |------|-------|------|
   | Product listing | `/products` (`?category&q&sort`) | `src/routes/list/ProductList.tsx` |
   | Product detail | `/products/:productId` | `src/routes/detail/ProductDetail.tsx` |
   | Cart (with in-page mock checkout) | `/cart` | `src/routes/cart/CartPage.tsx` |

   `/` redirects to `/products`. Unknown routes and unknown product ids show a friendly "not found" message with a link back.
5. **Responsive.** Usable from 360 px to 1440 px+ with no horizontal page scroll, and tap targets of at least 44 px on mobile.

## Stack
Vite · React 19 · TypeScript (strict) · React Router 7 (data router + loaders) · Zustand · Tailwind CSS 4 · shadcn/ui (radix-nova style, lucide icons) · Vitest + Testing Library · Vercel.

## Commands
```bash
npm run dev        # start dev server
npm run build      # type-check + production build
npm run lint       # ESLint (no-explicit-any is an error)
npm run typecheck  # tsc, strict
npm run check:any  # fails if `any` appears anywhere in src
npm test           # Vitest
```
A change is done only when `typecheck`, `lint`, `check:any` and `test` all pass. Some of these scripts and tools are added by tasks T01–T03, so they won't work before then.

## Project structure
```
src/
  types/        # interfaces & unions: product, cart, listing
  data/         # bundled catalogue + getProducts / getProductById
  lib/          # pure business logic: format, listing, cart, order (no React)
  store/        # Zustand stores (cart.ts)
  components/
    ui/         # shadcn-generated components — don't hand-edit unless needed
    *.tsx       # shared app components (ProductCard, AddToCartButton, …)
  routes/       # one folder per page: Page component + loader.ts
  router.tsx    # route table
```
Import through the `@/` alias (`@/lib/format`, not `../../lib/format`).

## Domain rules to remember
- Categories: `coffee`, `tea`, `equipment` (labels: Coffee, Tea, Brewing Equipment).
- `Product = BeverageProduct | EquipmentProduct`. Only beverages have `origin` and `tastingNotes`. Narrow with `isBeverage()`.
- Currency is **Philippine peso**: always format through `formatPrice` (`en-PH`, `PHP`), which gives `₱1,780.00`. Never write a currency symbol into strings by hand.
- Cart quantity per line is 1–10 (`MAX_QUANTITY_PER_LINE`). Adding the same product again increases its quantity. Out-of-stock products can't be added.
- Listing filter, search and sort live in the URL query string, not in the store.

## Conventions
- Put business logic in `src/lib/` as pure functions with unit tests. Keep components thin.
- Components are function components with a default export for pages and named exports for shared components. Props get an `interface <Name>Props`.
- Tests sit next to the code (`*.test.ts(x)`). Route tests use `createMemoryRouter`. Reset the cart store and `localStorage` in `beforeEach`.
- Accessibility: every image has meaningful `alt` text, controls are keyboard-usable, and status (out of stock, cart count) never relies on colour alone.
- Don't add new dependencies beyond the plan without asking.
