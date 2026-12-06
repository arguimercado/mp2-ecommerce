import type { Product } from './product'

/** Highest quantity allowed on a single cart line (BR-12). */
export const MAX_QUANTITY_PER_LINE = 10

/** Lowest quantity allowed on a cart line; removal is a separate action (BR-12). */
export const MIN_QUANTITY_PER_LINE = 1

/**
 * What the cart stores: only the product reference and quantity.
 * Prices are always read from the current catalogue (BR-15).
 */
export interface CartLine {
  productId: string
  /** Whole number from MIN_QUANTITY_PER_LINE to MAX_QUANTITY_PER_LINE. */
  quantity: number
}

/** A cart line joined with its current catalogue product, for display. */
export interface CartLineView {
  product: Product
  quantity: number
  /** price × quantity (BR-13). */
  lineTotal: number
}

/** Everything the cart page and header need, derived from the lines (BR-13). */
export interface CartSummary {
  lines: CartLineView[]
  /** Sum of all quantities. */
  itemCount: number
  /** Sum of all line totals, in pesos. */
  subtotal: number
}

/** Shape of the cart as saved in browser storage (BR-16). */
export interface PersistedCart {
  lines: CartLine[]
}

/** Outcome of trying to add one unit of a product (BR-10, BR-11, BR-12). */
export type AddToCartResult = 'added' | 'limit-reached' | 'unavailable'

/** Mock order confirmation shown after checkout (BR-18). */
export interface OrderConfirmation {
  /** Short code, unique within the session, e.g. "BL-7K2Q9X". */
  reference: string
  itemCount: number
  subtotal: number
}
