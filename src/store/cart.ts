import { useMemo } from 'react'
import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import { findProduct } from '@/data/products'
import { addLine, isPersistedCart, removeLine, sanitizeLines, setLineQuantity, summarize } from '@/lib/cart'
import { createOrderReference } from '@/lib/order'
import type { Product } from '@/types/product'
import type { AddToCartResult, CartLine, CartSummary, OrderConfirmation, PersistedCart } from '@/types/cart'

export const CART_STORAGE_KEY = 'brew-leaf-cart'
export const CART_STORAGE_VERSION = 1

export interface CartState {
  /** Only product ids and quantities; prices come from the catalogue (BR-15). */
  lines: CartLine[]
}

export interface CartActions {
  /** Adds one unit (BR-10, BR-11, BR-12). */
  addItem: (product: Product) => AddToCartResult
  /** +1 on an existing line; 'limit-reached' at 10 (BR-12). */
  increment: (productId: string) => AddToCartResult
  /** −1 on a line, never below 1 — removal is a separate action (BR-12). */
  decrement: (productId: string) => void
  remove: (productId: string) => void
  /** Places the mock order and empties the cart; null when the cart is empty (BR-17, BR-18). */
  checkout: () => OrderConfirmation | null
  clear: () => void
}

export type CartStore = CartState & CartActions

/** References issued this session, so each order reference is unique (BR-18). */
const issuedReferences = new Set<string>()

/**
 * localStorage that never throws: if storage is blocked or full, the cart keeps
 * working in memory for the visit (edge case: storage unavailable).
 */
const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    try {
      return window.localStorage.getItem(name)
    } catch {
      return null
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value)
    } catch {
      // Storage unavailable: keep the in-memory cart only.
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name)
    } catch {
      // Storage unavailable: nothing to remove.
    }
  },
}

/** Validates and cleans whatever was read from storage (BR-16). */
export function restoreCart(persisted: unknown, current: CartStore): CartStore {
  if (!isPersistedCart(persisted)) return { ...current, lines: [] }
  return { ...current, lines: sanitizeLines(persisted.lines, findProduct) }
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      lines: [],

      addItem: (product) => {
        const { lines, result } = addLine(get().lines, product)
        if (result === 'added') set({ lines })
        return result
      },

      increment: (productId) => {
        const product = findProduct(productId)
        if (!product) return 'unavailable'
        return get().addItem(product)
      },

      decrement: (productId) => {
        const line = get().lines.find((l) => l.productId === productId)
        if (line) set({ lines: setLineQuantity(get().lines, productId, line.quantity - 1) })
      },

      remove: (productId) => set({ lines: removeLine(get().lines, productId) }),

      checkout: () => {
        const summary = summarize(get().lines, findProduct)
        if (summary.itemCount === 0) return null
        const confirmation: OrderConfirmation = {
          reference: createOrderReference(issuedReferences),
          itemCount: summary.itemCount,
          subtotal: summary.subtotal,
        }
        set({ lines: [] })
        return confirmation
      },

      clear: () => set({ lines: [] }),
    }),
    {
      name: CART_STORAGE_KEY,
      version: CART_STORAGE_VERSION,
      storage: createJSONStorage<PersistedCart>(() => safeLocalStorage),
      partialize: (state): PersistedCart => ({ lines: state.lines }),
      // Older saved formats are discarded rather than migrated (edge case).
      migrate: (): PersistedCart => ({ lines: [] }),
      merge: restoreCart,
    },
  ),
)

/** Total units in the cart, for the header badge (BR-13, BR-14). */
export function useCartItemCount(): number {
  return useCartStore((state) => state.lines.reduce((sum, line) => sum + line.quantity, 0))
}

/** Lines priced from the current catalogue, with item count and subtotal (BR-13, BR-15). */
export function useCartSummary(): CartSummary {
  const lines = useCartStore((state) => state.lines)
  return useMemo(() => summarize(lines, findProduct), [lines])
}

