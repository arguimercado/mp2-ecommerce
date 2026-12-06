import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { findProduct } from '@/data/products'
import type { Product } from '@/types/product'
import { CART_STORAGE_KEY, CART_STORAGE_VERSION, useCartItemCount, useCartStore, useCartSummary } from './cart'

function product(id: string): Product {
  const found = findProduct(id)
  if (!found) throw new Error(`Test fixture missing from catalogue: ${id}`)
  return found
}

const sagada = product('sagada-heirloom') // ₱650, in stock
const benguet = product('benguet-arabica') // ₱480, in stock
const huila = product('colombia-huila') // out of stock

function saveToStorage(state: unknown, version = CART_STORAGE_VERSION): void {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ state, version }))
}

async function rehydrate(): Promise<void> {
  await act(async () => {
    await useCartStore.persist.rehydrate()
  })
}

const store = () => useCartStore.getState()

beforeEach(() => {
  useCartStore.setState({ lines: [] })
  localStorage.clear()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('cart store actions', () => {
  it('adds items and merges repeats into one line (BR-11, AC-10)', () => {
    expect(store().addItem(sagada)).toBe('added')
    expect(store().addItem(sagada)).toBe('added')
    expect(store().lines).toEqual([{ productId: sagada.id, quantity: 2 }])
  })

  it('refuses out-of-stock products (BR-10)', () => {
    expect(store().addItem(huila)).toBe('unavailable')
    expect(store().lines).toEqual([])
  })

  it('stops at 10 per line, via add or increment (BR-12, AC-12)', () => {
    useCartStore.setState({ lines: [{ productId: sagada.id, quantity: 10 }] })
    expect(store().addItem(sagada)).toBe('limit-reached')
    expect(store().increment(sagada.id)).toBe('limit-reached')
    expect(store().lines[0].quantity).toBe(10)
  })

  it('increments, decrements (not below 1) and removes (AC-13)', () => {
    store().addItem(benguet)
    expect(store().increment(benguet.id)).toBe('added')
    expect(store().lines[0].quantity).toBe(2)
    store().decrement(benguet.id)
    store().decrement(benguet.id)
    expect(store().lines[0].quantity).toBe(1)
    store().remove(benguet.id)
    expect(store().lines).toEqual([])
  })

  it('reports unavailable when incrementing an unknown product', () => {
    expect(store().increment('not-a-product')).toBe('unavailable')
  })
})

describe('checkout (BR-17, BR-18, AC-18)', () => {
  it('checkout on empty cart returns null', () => {
    expect(store().checkout()).toBeNull()
  })

  it('returns a confirmation and clears the lines', () => {
    store().addItem(sagada)
    store().addItem(sagada)
    store().addItem(benguet)

    const confirmation = store().checkout()

    expect(confirmation).toEqual({ reference: expect.stringMatching(/^BL-[0-9A-Z]{6}$/), itemCount: 3, subtotal: 1780 })
    expect(store().lines).toEqual([])
  })

  it('a second, immediate checkout does nothing (double click)', () => {
    store().addItem(sagada)
    expect(store().checkout()).not.toBeNull()
    expect(store().checkout()).toBeNull()
  })

  it('issues a different reference for each order', () => {
    store().addItem(sagada)
    const first = store().checkout()
    store().addItem(sagada)
    const second = store().checkout()
    expect(first?.reference).not.toBe(second?.reference)
  })
})

describe('persistence (BR-16, AC-15, AC-16)', () => {
  it('saves only product ids and quantities', () => {
    store().addItem(sagada)
    expect(JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? 'null')).toEqual({
      state: { lines: [{ productId: sagada.id, quantity: 1 }] },
      version: CART_STORAGE_VERSION,
    })
  })

  it('lines rehydrate from localStorage', async () => {
    saveToStorage({
      lines: [
        { productId: sagada.id, quantity: 2 },
        { productId: benguet.id, quantity: 1 },
      ],
    })
    await rehydrate()
    expect(store().lines).toEqual([
      { productId: sagada.id, quantity: 2 },
      { productId: benguet.id, quantity: 1 },
    ])
  })

  it('drops unknown and out-of-stock lines, keeping the rest', async () => {
    saveToStorage({
      lines: [
        { productId: 'discontinued-blend', quantity: 1 },
        { productId: huila.id, quantity: 2 },
        { productId: benguet.id, quantity: 3 },
      ],
    })
    await rehydrate()
    expect(store().lines).toEqual([{ productId: benguet.id, quantity: 3 }])
  })

  it('corrupt saved data gives an empty cart', async () => {
    useCartStore.setState({ lines: [{ productId: sagada.id, quantity: 1 }] })
    saveToStorage({ lines: [{ productId: 42, quantity: 'many' }] })
    await rehydrate()
    expect(store().lines).toEqual([])
  })

  it('unparseable saved text leaves an empty cart and does not throw', async () => {
    localStorage.setItem(CART_STORAGE_KEY, '{not json')
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    await rehydrate()
    expect(store().lines).toEqual([])
  })

  it('discards data saved in an older format', async () => {
    saveToStorage({ items: { [sagada.id]: 2 } }, 0)
    await rehydrate()
    expect(store().lines).toEqual([])
  })

  it('keeps working in memory when localStorage throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError')
    })
    expect(() => store().addItem(sagada)).not.toThrow()
    expect(store().lines).toEqual([{ productId: sagada.id, quantity: 1 }])
  })
})

describe('selector hooks', () => {
  it('useCartItemCount sums quantities and updates (BR-14)', () => {
    const { result } = renderHook(() => useCartItemCount())
    expect(result.current).toBe(0)
    act(() => {
      store().addItem(sagada)
      store().addItem(sagada)
      store().addItem(benguet)
    })
    expect(result.current).toBe(3)
  })

  it('useCartSummary prices lines from the catalogue (AC-14)', () => {
    act(() => {
      useCartStore.setState({
        lines: [
          { productId: sagada.id, quantity: 2 },
          { productId: benguet.id, quantity: 1 },
        ],
      })
    })
    const { result } = renderHook(() => useCartSummary())
    expect(result.current.lines.map((l) => l.lineTotal)).toEqual([1300, 480])
    expect(result.current.subtotal).toBe(1780)
    expect(result.current.itemCount).toBe(3)
  })

  it('useCartSummary returns the same object while the cart is unchanged', () => {
    const { result, rerender } = renderHook(() => useCartSummary())
    const first = result.current
    rerender()
    expect(result.current).toBe(first)
  })
})
