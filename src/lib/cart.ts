import type { Product } from '@/types/product'

import {
  MAX_QUANTITY_PER_LINE,
  MIN_QUANTITY_PER_LINE,
  type AddToCartResult,
  type CartLine,
  type CartLineView,
  type CartSummary,
  type PersistedCart,
} from '@/types/cart'

/** Finds a product in the current catalogue; null when it no longer exists. */
export type ProductLookup = (productId: string) => Product | null

export interface AddLineOutcome {
  lines: CartLine[]
  result: AddToCartResult
}

/** Keeps a quantity a whole number within 1..10 (BR-12). */
export function clampQuantity(quantity: number): number {
  const whole = Number.isFinite(quantity) ? Math.round(quantity) : MIN_QUANTITY_PER_LINE
  return Math.min(MAX_QUANTITY_PER_LINE, Math.max(MIN_QUANTITY_PER_LINE, whole))
}

/**
 * Adds one unit of a product (BR-10, BR-11, BR-12):
 * out of stock → unchanged, 'unavailable'; already at 10 → unchanged, 'limit-reached';
 * already in cart → quantity + 1; otherwise a new line with quantity 1.
 */
export function addLine(lines: readonly CartLine[], product: Product): AddLineOutcome {
  
  if (!product.inStock) return { lines: [...lines], result: 'unavailable' }

  const existing = lines.find((line) => line.productId === product.id)
  if (!existing) {
    return { lines: [...lines, { productId: product.id, quantity: MIN_QUANTITY_PER_LINE }], result: 'added' }
  }
  if (existing.quantity >= MAX_QUANTITY_PER_LINE) {
    return { lines: [...lines], result: 'limit-reached' }
  }
  return {
    lines: lines.map((line) => (line.productId === product.id ? { ...line, quantity: line.quantity + 1 } : line)),
    result: 'added',
  }
}

/** Sets a line's quantity, clamped to 1..10 (BR-12). Unknown products are ignored. */
export function setLineQuantity(lines: readonly CartLine[], productId: string, quantity: number): CartLine[] {
  return lines.map((line) => (line.productId === productId ? { ...line, quantity: clampQuantity(quantity) } : line))
}

/** Removes a product's line entirely. */
export function removeLine(lines: readonly CartLine[], productId: string): CartLine[] {
  return lines.filter((line) => line.productId !== productId)
}

/**
 * Joins lines with current catalogue prices and totals them (BR-13, BR-15).
 * Lines whose product can't be found are skipped.
 */
export function summarize(lines: readonly CartLine[], lookup: ProductLookup): CartSummary {
  const views: CartLineView[] = []
  for (const line of lines) {
    const product = lookup(line.productId)
    if (product) views.push({ product, quantity: line.quantity, lineTotal: product.price * line.quantity })
  }
  return {
    lines: views,
    itemCount: views.reduce((sum, view) => sum + view.quantity, 0),
    subtotal: views.reduce((sum, view) => sum + view.lineTotal, 0),
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isCartLine(value: unknown): value is CartLine {
  return (
    isRecord(value) &&
    typeof value.productId === 'string' &&
    typeof value.quantity === 'number' &&
    Number.isInteger(value.quantity)
  )
}

/** Type guard for cart data read back from browser storage (BR-16). */
export function isPersistedCart(value: unknown): value is PersistedCart {
  return isRecord(value) && Array.isArray(value.lines) && value.lines.every(isCartLine)
}

/**
 * Cleans restored lines (BR-16): drops products that no longer exist or are out
 * of stock, merges duplicate products, and clamps quantities to 1..10.
 */
export function sanitizeLines(lines: readonly CartLine[], lookup: ProductLookup): CartLine[] {
  const merged = new Map<string, number>()
  for (const line of lines) {
    const product = lookup(line.productId)
    if (!product || !product.inStock) continue
    merged.set(line.productId, (merged.get(line.productId) ?? 0) + line.quantity)
  }
  return [...merged].map(([productId, quantity]) => ({ productId, quantity: clampQuantity(quantity) }))
}
