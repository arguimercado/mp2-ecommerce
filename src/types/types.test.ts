import { describe, expect, it } from 'vitest'
import { CATEGORIES, CATEGORY_LABELS, isBeverage, type Product } from './product'
import { MAX_QUANTITY_PER_LINE, MIN_QUANTITY_PER_LINE } from './cart'
import { DEFAULT_LISTING_PARAMS, SORT_LABELS, SORT_OPTIONS } from './listing'

const base = {
  name: 'Item',
  price: 100,
  image: '/x.jpg',
  imageAlt: 'x',
  shortDescription: 's',
  description: 'd',
  packSize: '1 unit',
  inStock: true,
}

describe('types', () => {
  it('isBeverage narrows correctly', () => {
    const coffee: Product = { ...base, id: 'c', category: 'coffee', origin: 'Benguet', tastingNotes: ['cocoa'] }
    const tea: Product = { ...base, id: 't', category: 'tea', origin: 'Assam', tastingNotes: ['malt'] }
    const kettle: Product = { ...base, id: 'k', category: 'equipment' }

    expect(isBeverage(coffee)).toBe(true)
    expect(isBeverage(tea)).toBe(true)
    expect(isBeverage(kettle)).toBe(false)

    if (isBeverage(coffee)) {
      // Compiles only because the guard narrowed the type to BeverageProduct.
      expect(coffee.origin).toBe('Benguet')
    }
  })

  it('has exactly three categories, each with a label (BR-01)', () => {
    expect(CATEGORIES).toEqual(['coffee', 'tea', 'equipment'])
    expect(CATEGORY_LABELS).toEqual({ coffee: 'Coffee', tea: 'Tea', equipment: 'Brewing Equipment' })
  })

  it('caps line quantity at 1..10 (BR-12)', () => {
    expect(MIN_QUANTITY_PER_LINE).toBe(1)
    expect(MAX_QUANTITY_PER_LINE).toBe(10)
  })

  it('defines four sort options with labels and listing defaults (BR-04, BR-07)', () => {
    expect(SORT_OPTIONS).toHaveLength(4)
    expect(Object.keys(SORT_LABELS)).toEqual([...SORT_OPTIONS])
    expect(DEFAULT_LISTING_PARAMS).toEqual({ category: 'all', query: '', sort: 'featured' })
  })
})
