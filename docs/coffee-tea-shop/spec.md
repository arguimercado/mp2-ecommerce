# Coffee & Tea Shop (MP2) — Specification

Status: Approved (2026-12-06)   ·   Owner: MP2 author   ·   Last updated: 2026-12-06

## Summary
A small online storefront for specialty coffee, tea and brewing equipment. Shoppers can browse the catalogue, narrow it by category, search it by name and sort it. They can open a product to read its details, add items to a cart, adjust quantities, and place a mock order. It is a standalone graded mini project (MP2). It is a front-end only shop: there are no accounts, no real payments and no back office.

## Problem & Goals
- **Problem:** The course needs a self-contained shop that shows typed data modelling, shared cart state and a consistent component library across three pages. It must sell a clearly different category from the capstone.
- **Goals:**
  - A shopper can go from the listing to a placed mock order in 5 clicks or fewer (open product → add → open cart → checkout → confirm).
  - All three pages (listing, detail, cart) can be used at 360 px and at 1440 px wide with no horizontal scrolling.
  - The cart survives a page refresh with 100% of its lines and quantities intact.
  - Every item in the brief's Definition of Done (see the end of this document) is a genuine "yes" at submission.

## Non-goals
- No user accounts, sign-in, wishlists or order history.
- No real payment, shipping address, delivery options, tax or discount codes.
- No inventory reservation. Stock status is read-only catalogue data.
- No admin screens for editing products or prices.
- No product variants (for example grind size or pack weight choice). Each product is one sellable item with a fixed pack size.
- No syncing the cart between open browser tabs or devices.
- No live data source. The catalogue ships with the app.
- No pagination or infinite scroll. The catalogue is small (see NFRs).
- No reviews or ratings.

## Users & Roles
| Role | What they can do in this feature |
|------|----------------------------------|
| Shopper (anonymous visitor) | Browse, filter, search and sort products. View product details. Add, update and remove cart items. Place a mock order. |

There is only one role. Every visitor has the same capabilities.

## User Stories
- **US-01** As a shopper, I want to see all products in a grid with name, image, price and stock status so that I can quickly scan what is on offer.
- **US-02** As a shopper, I want to filter products by category so that I only see coffee, only tea or only brewing equipment.
- **US-03** As a shopper, I want to search products by name so that I can find a specific item fast.
- **US-04** As a shopper, I want to sort products by price or name so that I can compare options.
- **US-05** As a shopper, I want to open a product's detail page so that I can read its description, origin and tasting notes before buying.
- **US-06** As a shopper, I want to add a product to my cart from the listing or the detail page so that I can collect items to buy.
- **US-07** As a shopper, I want to see how many items are in my cart from any page so that I always know what I've added.
- **US-08** As a shopper, I want to change the quantity of a cart line or remove it so that the cart reflects what I actually want.
- **US-09** As a shopper, I want to see line totals and a cart subtotal so that I know what I'll pay.
- **US-10** As a shopper, I want my cart to still be there after I refresh or reopen the page so that I don't lose my selection.
- **US-11** As a shopper, I want to place a (mock) order and see a confirmation so that the purchase flow feels complete.
- **US-12** As a shopper on a phone, I want every page to fit my screen so that I can shop without zooming or scrolling sideways.

## Business Rules
**Catalogue**
- **BR-01** The catalogue contains between 12 and 30 products across exactly three categories: **Coffee**, **Tea** and **Brewing Equipment**. Each category has at least 3 products.
- **BR-02** Every product has a unique identifier, name, category, price, image, short description, long description, pack size (for example "250 g" or "1 unit") and in-stock flag. Coffee and tea products also have an origin and tasting notes. Equipment products have neither.
- **BR-03** Prices are shown in Philippine pesos (PHP) with a "₱" symbol, a comma between thousands and exactly 2 decimal places (for example ₱450.00 or ₱1,250.00). All totals are rounded to 2 decimals for display only. Calculations use the unrounded values.

**Listing: filter, search, sort**
- **BR-04** The category filter offers "All" plus the three categories. The default is "All". Only one category can be selected at a time.
- **BR-05** Search matches products whose name contains the search text, ignoring letter case and leading/trailing spaces. Empty or whitespace-only search text means "no search".
- **BR-06** Filter and search combine: a product is shown only if it matches the selected category AND the search text.
- **BR-07** Sort options are: **Featured** (catalogue order, default), **Price: low to high**, **Price: high to low**, **Name: A–Z**. Products with equal sort values keep catalogue order.
- **BR-08** The current filter, search text and sort are kept in the page address. Reloading the page, sharing the link or pressing Back from a detail page restores the same results.
- **BR-09** Out-of-stock products are still listed and viewable. They are clearly labelled "Out of stock".

**Cart**
- **BR-10** An out-of-stock product cannot be added to the cart. Its add button is disabled.
- **BR-11** Adding a product that is already in the cart increases that line's quantity by 1. It does not create a second line.
- **BR-12** A cart line's quantity must be a whole number from 1 to 10. Increasing past 10 is blocked and the shopper sees a message about the limit. Decreasing below 1 is not offered; removal is a separate, explicit action.
- **BR-13** Line total = product price × quantity. Cart subtotal = sum of all line totals. Item count = sum of all quantities.
- **BR-14** The header on every page shows the cart item count (BR-13). It shows no count when the cart is empty.
- **BR-15** Prices in the cart always come from the current catalogue, not from the moment the item was added.
- **BR-16** The cart is saved in the shopper's browser and restored on page load. Lines whose product no longer exists in the catalogue, or is now out of stock, are dropped on restore. Saved data that cannot be read is discarded and the cart starts empty.

**Mock checkout**
- **BR-17** "Place order" is only available when the cart has at least one line.
- **BR-18** Placing an order takes no payment and asks for no personal data. It shows a confirmation with an order reference (a short code unique within the session), the item count and the subtotal. It then empties the cart.

## Acceptance Criteria
- **AC-01** (US-01, BR-01, BR-02, BR-03) Given the catalogue, when the shopper opens the listing, then every product appears as a card with image, name, category, pack size and price formatted like "₱450.00".
- **AC-02** (US-01, BR-09) Given a product is out of stock, when it appears on the listing, then it shows an "Out of stock" label and its add button is disabled.
- **AC-03** (US-02, BR-04) Given the listing shows "All", when the shopper selects "Tea", then only Tea products are shown and "Tea" is visibly selected.
- **AC-04** (US-03, BR-05) Given the catalogue has a product named "Ethiopia Yirgacheffe", when the shopper types "  yirga " in search, then that product is shown.
- **AC-05** (US-02, US-03, BR-06) Given "Coffee" is selected, when the shopper searches for a term that only matches a Tea product, then no products are shown and the empty-results state appears (see Edge Cases).
- **AC-06** (US-04, BR-07) Given the listing, when the shopper chooses "Price: low to high", then products are ordered by ascending price, and equal prices keep catalogue order.
- **AC-07** (US-04, BR-08) Given the shopper selected "Tea", searched "green" and sorted by "Name: A–Z", when they open a product and press Back, then the listing shows the same category, search text, sort and results.
- **AC-08** (US-05, BR-02) Given a coffee product, when the shopper opens its detail page, then they see a larger image, name, price, pack size, long description, origin, tasting notes, stock status and an add-to-cart control.
- **AC-09** (US-05, BR-02) Given an equipment product, when the shopper opens its detail page, then no origin or tasting-notes fields are shown (not even empty ones).
- **AC-10** (US-06, BR-11, BR-14) Given an empty cart, when the shopper adds the same in-stock product twice, then the cart has 1 line with quantity 2 and the header count shows 2.
- **AC-11** (US-06) Given an in-stock product, when the shopper adds it from either the listing or the detail page, then a short confirmation (for example a toast) says the item was added, and they stay on the current page.
- **AC-12** (US-08, BR-12) Given a cart line with quantity 10, when the shopper tries to increase it, then the quantity stays 10 and a message explains the 10-per-item limit. This also applies to adding from the listing or detail page.
- **AC-13** (US-08, BR-12) Given a cart line with quantity 1, then the decrease control is disabled and a separate "Remove" control removes the line.
- **AC-14** (US-09, BR-13) Given a ₱650.00 product × 2 and a ₱480.00 product × 1, when the shopper views the cart, then the line totals read ₱1,300.00 and ₱480.00, the subtotal reads ₱1,780.00 and the item count is 3.
- **AC-15** (US-10, BR-16) Given a cart with 2 lines, when the shopper refreshes the browser, then the same 2 lines with the same quantities are shown.
- **AC-16** (US-10, BR-16) Given the saved cart contains a product that has since been removed from the catalogue, when the page loads, then that line is dropped and the rest of the cart is intact.
- **AC-17** (US-11, BR-17) Given an empty cart, when the shopper views the cart page, then "Place order" is not available. An empty-cart message with a link back to the listing is shown instead.
- **AC-18** (US-11, BR-18) Given a cart with items, when the shopper places the order, then a confirmation shows an order reference, the item count and the subtotal, the cart becomes empty, and the header count disappears.
- **AC-19** (US-12) Given a 360 px wide screen, when the shopper uses the listing, detail and cart pages, then all content and controls are reachable without horizontal scrolling and tap targets are at least 44 × 44 px.
- **AC-20** (US-12) Given a 1440 px wide screen, when the shopper views the listing, then products are shown in at least 3 columns.

## Edge Cases & Error Handling
- **Unknown product address** (for example a mistyped or deleted product link) → the detail page shows "Product not found" with a link back to the listing. No crash, no blank page.
- **Unknown page address** → a "Page not found" message with a link to the listing.
- **No search/filter results** → the message "No products match your filters" and a "Clear filters" action that resets to "All", empty search and Featured.
- **Invalid values in the page address** (for example an unknown category or sort) → fall back silently to the default for that value.
- **Very long search text** → accepted, limited to 100 characters. No error shown.
- **Double-click on add** → each click counts as one add (BR-11), still capped at 10 (BR-12).
- **Adding at the 10 limit** from the listing or detail page → nothing is added and the limit message is shown.
- **Stored cart corrupted or from an older format** → discarded, start with an empty cart, no error shown to the shopper.
- **Browser storage unavailable** (for example a private mode that blocks it) → the cart works for the current visit but is not kept after refresh. No error is shown.
- **Product becomes out of stock while in the cart** (catalogue updated between visits) → the line is dropped on restore (BR-16).
- **Two open tabs** → each tab works on its own. The last tab to change the cart wins on the next refresh. This is accepted (see Non-goals).
- **Image fails to load** → a neutral placeholder is shown and the layout keeps its shape. The product name stays readable.
- **Placing an order twice quickly** → only one confirmation is produced. The second action has no effect because the cart is already empty.
- **Dates/time zones** → not applicable. No dates are shown or stored. The order reference does not encode a date.
- **Large volumes** → the cart can hold every catalogue product at quantity 10 (up to 300 units) and the totals stay correct.

## Data (conceptual)
- **Product:** identifier, name, category (Coffee | Tea | Brewing Equipment), price in Philippine pesos, image, short description (listing), long description (detail), pack size, in-stock flag. Coffee and tea only: origin (country/region) and tasting notes (a short list, for example "citrus, jasmine").
- **Category:** one of the three fixed names above.
- **Cart line:** which product, and a quantity from 1 to 10. Price and totals are derived, not stored.
- **Cart:** the list of cart lines. Derived: item count and subtotal.
- **Listing view settings:** selected category, search text, sort option. Kept in the page address.
- **Order confirmation (mock):** order reference, item count, subtotal. Shown once and not stored.

## Permissions & Security
- All content is public. There is no authentication.
- No personal or payment data is collected, displayed or stored.
- Only the cart (product identifiers and quantities) is stored, and only in the shopper's own browser.
- Search text and address values are treated as plain text and never interpreted as markup.
- No audit trail is needed.

## Non-functional Requirements
- **Responsiveness:** fully usable from 360 px to 1920 px wide. The layout adapts at phone, tablet and desktop widths.
- **Performance:** with up to 30 products, filtering, searching and sorting update results within 100 ms of input on a mid-range phone. The listing's first view loads in under 2 s on a typical 4G connection when deployed.
- **Accessibility:** every control can be reached and used by keyboard with a visible focus indicator. Images have meaningful alternative text. Stock status and the cart count do not rely on colour alone. Text contrast meets WCAG AA.
- **Visual consistency:** all interactive and display elements (buttons, cards, inputs, selects, badges, toasts) come from the project's chosen component library, with no unstyled browser-default controls.
- **Localisation:** English only. Philippine pesos (PHP) only.
- **Multi-tenancy / time zones:** not applicable.
- **Data correctness:** every core data shape (product, cart line, cart, view settings, order confirmation) has an explicit, strictly typed definition. No untyped "anything" values are allowed anywhere in the codebase.

## External constraints (fixed by the MP2 brief)
These are assessment requirements, not design choices. They are recorded here so they can be checked. How to meet them belongs in plan.md.
- React + TypeScript front end, with typed interfaces throughout and zero `any`.
- Cart state managed through a Zustand store.
- Three pages: product listing, product detail, cart.
- Styled with shadcn/ui components.
- Responsive on desktop and mobile.
- Product category clearly different from the capstone's.
- GitHub repository with a README containing setup instructions and screenshots (listing, detail, cart; desktop and mobile).
- Stretch: deployed to Vercel with the live URL in the README.

### Definition of Done checklist
- [ ] Typed interfaces: every core data shape has a real TypeScript interface; zero `any`
- [ ] Zustand cart state: the cart is managed through a Zustand store
- [ ] 3 pages: product listing, product detail and cart all exist and work
- [ ] shadcn/ui: components use shadcn/ui, not raw unstyled elements
- [ ] Responsive: usable on desktop and mobile widths
- [ ] Different domain: Coffee & Tea is clearly different from the capstone
- [ ] GitHub repo with README: setup instructions and screenshots present
- [ ] (Stretch) Deployed to Vercel: live URL in the README

## Open Questions
- [NEEDS CLARIFICATION] What is the capstone's product category? This confirms that "Coffee & Tea" passes the "clearly different domain" check.
- [NEEDS CLARIFICATION] Is a per-item limit of 10 acceptable, or should there be no limit or a different one?
- [NEEDS CLARIFICATION] Product images: use free stock photos (for example from an open photo site) or generated placeholders? This affects visual quality in the README screenshots.
- [NEEDS CLARIFICATION] Should the mock checkout show its confirmation on the cart page itself or on its own confirmation screen? The brief counts only three pages, so the default assumption is on the cart page.
