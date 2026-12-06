import { describe, expect, it } from 'vitest'
import type { Product } from '@/types/product'
import type { CartLine } from '@/types/cart'
import {
  addLine,
  clampQuantity,
  isPersistedCart,
  removeLine,
  sanitizeLines,
  setLineQuantity,
  summarize,
  type ProductLookup,
} from './cart'

const base = { image: '/x.jpg', imageAlt: 'x', shortDescription: 's', description: 'd', packSize: '1' }
const sagada: Product = { ...base, id: 'sagada', name: 'Sagada', category: 'coffee', price: 650, inStock: true, origin: 'PH', tastingNotes: ['honey'] }
const benguet: Product = { ...base, id: 'benguet', name: 'Benguet', category: 'coffee', price: 480, inStock: true, origin: 'PH', tastingNotes: ['cocoa'] }
const soldOut: Product = { ...base, id: 'grinder', name: 'Grinder', category: 'equipment', price: 3200, inStock: false }

const catalogue = [sagada, benguet, soldOut]
const lookup: ProductLookup = (id) => catalogue.find((p) => p.id === id) ?? null

describe('addLine', () => {
  it('adds a new product with quantity 1', () => {
    expect(addLine([], sagada)).toEqual({ lines: [{ productId: 'sagada', quantity: 1 }], result: 'added' })
  })

  it('adding the same product twice gives one line with quantity 2 (BR-11, AC-10)', () => {
    const once = addLine([], sagada).lines
    const twice = addLine(once, sagada)
    expect(twice.result).toBe('added')
    expect(twice.lines).toEqual([{ productId: 'sagada', quantity: 2 }])
  })

  it('refuses out-of-stock products (BR-10)', () => {
    expect(addLine([], soldOut)).toEqual({ lines: [], result: 'unavailable' })
  })

  it('caps quantity at 10 and reports limit-reached (BR-12, AC-12)', () => {
    const atLimit: CartLine[] = [{ productId: 'sagada', quantity: 10 }]
    expect(addLine(atLimit, sagada)).toEqual({ lines: atLimit, result: 'limit-reached' })
  })

  it('does not mutate the input', () => {
    const lines: CartLine[] = [{ productId: 'sagada', quantity: 1 }]
    addLine(lines, sagada)
    expect(lines).toEqual([{ productId: 'sagada', quantity: 1 }])
  })
})

describe('setLineQuantity / removeLine / clampQuantity', () => {
  const lines: CartLine[] = [
    { productId: 'sagada', quantity: 2 },
    { productId: 'benguet', quantity: 1 },
  ]

  it('sets a quantity within 1..10 (BR-12)', () => {
    expect(setLineQuantity(lines, 'sagada', 5)[0].quantity).toBe(5)
    expect(setLineQuantity(lines, 'sagada', 11)[0].quantity).toBe(10)
    expect(setLineQuantity(lines, 'sagada', 0)[0].quantity).toBe(1)
  })

  it('ignores unknown products', () => {
    expect(setLineQuantity(lines, 'nope', 4)).toEqual(lines)
  })

  it('removes a line', () => {
    expect(removeLine(lines, 'sagada')).toEqual([{ productId: 'benguet', quantity: 1 }])
  })

  it('clamps to whole numbers, treating NaN as 1', () => {
    expect(clampQuantity(2.6)).toBe(3)
    expect(clampQuantity(-4)).toBe(1)
    expect(clampQuantity(Number.NaN)).toBe(1)
    expect(clampQuantity(Number.POSITIVE_INFINITY)).toBe(1)
  })
})

describe('summarize (BR-13, BR-15, AC-14)', () => {
  it('summarize 650×2 + 480×1 = 1780, 3 items', () => {
    const summary = summarize(
      [
        { productId: 'sagada', quantity: 2 },
        { productId: 'benguet', quantity: 1 },
      ],
      lookup,
    )
    expect(summary.lines.map((l) => l.lineTotal)).toEqual([1300, 480])
    expect(summary.subtotal).toBe(1780)
    expect(summary.itemCount).toBe(3)
  })

  it('uses the current catalogue price, not a stored one (BR-15)', () => {
    const repriced: ProductLookup = (id) => (id === 'sagada' ? { ...sagada, price: 700 } : null)
    expect(summarize([{ productId: 'sagada', quantity: 1 }], repriced).subtotal).toBe(700)
  })

  it('is empty for an empty cart', () => {
    expect(summarize([], lookup)).toEqual({ lines: [], itemCount: 0, subtotal: 0 })
  })

  it('skips lines whose product no longer exists', () => {
    expect(summarize([{ productId: 'gone', quantity: 3 }], lookup).itemCount).toBe(0)
  })

  it('handles large carts (300 units) correctly', () => {
    const many = Array.from({ length: 30 }, (_, i) => ({ ...sagada, id: `p${i}`, price: 999.99 }))
    const manyLookup: ProductLookup = (id) => many.find((p) => p.id === id) ?? null
    const summary = summarize(
      many.map((p) => ({ productId: p.id, quantity: 10 })),
      manyLookup,
    )
    expect(summary.itemCount).toBe(300)
    expect(summary.subtotal).toBeCloseTo(299997, 2)
  })
})

describe('isPersistedCart (BR-16)', () => {
  it('accepts well-formed data', () => {
    expect(isPersistedCart({ lines: [] })).toBe(true)
    expect(isPersistedCart({ lines: [{ productId: 'sagada', quantity: 2 }] })).toBe(true)
  })

  it.each([
    ['null', null],
    ['a string', 'lines'],
    ['an array', []],
    ['missing lines', {}],
    ['lines not an array', { lines: 'x' }],
    ['non-string id', { lines: [{ productId: 7, quantity: 1 }] }],
    ['fractional quantity', { lines: [{ productId: 'a', quantity: 1.5 }] }],
    ['string quantity', { lines: [{ productId: 'a', quantity: '2' }] }],
    ['null line', { lines: [null] }],
  ])('rejects corrupt data: %s', (_label, value) => {
    expect(isPersistedCart(value)).toBe(false)
  })
})

describe('sanitizeLines (BR-16, AC-16)', () => {
  it('drops unknown and out-of-stock products, keeping the rest', () => {
    const restored: CartLine[] = [
      { productId: 'sagada', quantity: 2 },
      { productId: 'removed-product', quantity: 1 },
      { productId: 'grinder', quantity: 1 },
    ]
    expect(sanitizeLines(restored, lookup)).toEqual([{ productId: 'sagada', quantity: 2 }])
  })

  it('merges duplicates and clamps quantities to 1..10', () => {
    const restored: CartLine[] = [
      { productId: 'sagada', quantity: 7 },
      { productId: 'sagada', quantity: 6 },
      { productId: 'benguet', quantity: -3 },
    ]
    expect(sanitizeLines(restored, lookup)).toEqual([
      { productId: 'sagada', quantity: 10 },
      { productId: 'benguet', quantity: 1 },
    ])
  })
})
