import { describe, expect, it } from 'vitest'
import type { Product } from '@/types/product'
import { DEFAULT_LISTING_PARAMS, type ListingParams } from '@/types/listing'
import {
  applyListing,
  hasActiveFilters,
  isCategoryFilter,
  isSortOption,
  parseListingParams,
  readListingSearch,
  toSearchParams,
} from './listing'

const base = { image: '/x.jpg', imageAlt: 'x', shortDescription: 's', description: 'd', packSize: '1', inStock: true }

const products: Product[] = [
  { ...base, id: 'yirga', name: 'Ethiopia Yirgacheffe', category: 'coffee', price: 720, origin: 'ET', tastingNotes: ['lemon'] },
  { ...base, id: 'sencha', name: 'Sencha Green Tea', category: 'tea', price: 520, origin: 'JP', tastingNotes: ['grass'] },
  { ...base, id: 'barako', name: 'Batangas Barako', category: 'coffee', price: 420, origin: 'PH', tastingNotes: ['smoke'] },
  { ...base, id: 'earl', name: 'earl Grey', category: 'tea', price: 420, origin: 'LK', tastingNotes: ['bergamot'] },
  { ...base, id: 'press', name: 'French Press', category: 'equipment', price: 1290 },
  { ...base, id: 'pearls', name: 'Jasmine Green Pearls', category: 'tea', price: 680, origin: 'CN', tastingNotes: ['jasmine'] },
]

const params = (overrides: Partial<ListingParams> = {}): ListingParams => ({ ...DEFAULT_LISTING_PARAMS, ...overrides })
const ids = (list: Product[]) => list.map((p) => p.id)

describe('applyListing', () => {
  it('returns all products in catalogue order by default', () => {
    expect(ids(applyListing(products, params()))).toEqual(['yirga', 'sencha', 'barako', 'earl', 'press', 'pearls'])
  })

  it('filters by category (BR-04, AC-03)', () => {
    expect(ids(applyListing(products, params({ category: 'tea' })))).toEqual(['sencha', 'earl', 'pearls'])
    expect(ids(applyListing(products, params({ category: 'equipment' })))).toEqual(['press'])
  })

  it('search trims and ignores case (BR-05, AC-04)', () => {
    expect(ids(applyListing(products, params({ query: '  yirga ' })))).toEqual(['yirga'])
    expect(ids(applyListing(products, params({ query: 'GREEN' })))).toEqual(['sencha', 'pearls'])
  })

  it('treats blank search as no search (BR-05)', () => {
    expect(applyListing(products, params({ query: '   ' }))).toHaveLength(products.length)
  })

  it('combines category AND search (BR-06, AC-05)', () => {
    expect(ids(applyListing(products, params({ category: 'tea', query: 'green' })))).toEqual(['sencha', 'pearls'])
    expect(applyListing(products, params({ category: 'coffee', query: 'sencha' }))).toEqual([])
  })

  it('sorts by price low to high, keeping catalogue order for equal prices (BR-07, AC-06)', () => {
    // barako and earl are both 420 — barako comes first in the catalogue.
    expect(ids(applyListing(products, params({ sort: 'price-asc' })))).toEqual(['barako', 'earl', 'sencha', 'pearls', 'yirga', 'press'])
  })

  it('sorts by price high to low, stable on ties (BR-07)', () => {
    expect(ids(applyListing(products, params({ sort: 'price-desc' })))).toEqual(['press', 'yirga', 'pearls', 'sencha', 'barako', 'earl'])
  })

  it('sorts by name A–Z ignoring case (BR-07)', () => {
    expect(ids(applyListing(products, params({ sort: 'name-asc' })))).toEqual(['barako', 'earl', 'yirga', 'press', 'pearls', 'sencha'])
  })

  it('does not mutate the input array', () => {
    const before = ids(products)
    applyListing(products, params({ sort: 'price-desc' }))
    expect(ids(products)).toEqual(before)
  })
})

describe('parseListingParams / toSearchParams (BR-08, AC-07)', () => {
  it('reads valid values from the URL', () => {
    expect(parseListingParams(new URLSearchParams('category=tea&q=green&sort=name-asc'))).toEqual({
      category: 'tea',
      query: 'green',
      sort: 'name-asc',
    })
  })

  it('falls back to defaults for missing or invalid values', () => {
    expect(parseListingParams(new URLSearchParams(''))).toEqual(DEFAULT_LISTING_PARAMS)
    expect(parseListingParams(new URLSearchParams('category=snacks&sort=random'))).toEqual(DEFAULT_LISTING_PARAMS)
    expect(parseListingParams(new URLSearchParams('category=Tea'))).toEqual(DEFAULT_LISTING_PARAMS)
  })

  it('caps search text at 100 characters', () => {
    const long = 'a'.repeat(250)
    expect(parseListingParams(new URLSearchParams({ q: long })).query).toHaveLength(100)
    expect(toSearchParams(params({ query: long })).get('q')).toHaveLength(100)
  })

  it('omits defaults and blank search from the query string', () => {
    expect(toSearchParams(params()).toString()).toBe('')
    expect(toSearchParams(params({ query: '   ' })).toString()).toBe('')
  })

  it('round-trips settings through the URL', () => {
    const settings = params({ category: 'tea', query: 'green tea', sort: 'price-desc' })
    expect(parseListingParams(toSearchParams(settings))).toEqual(settings)
  })
})

describe('hasActiveFilters', () => {
  it('is false only for the defaults', () => {
    expect(hasActiveFilters(params())).toBe(false)
    expect(hasActiveFilters(params({ query: '  ' }))).toBe(false)
    expect(hasActiveFilters(params({ category: 'coffee' }))).toBe(true)
    expect(hasActiveFilters(params({ query: 'x' }))).toBe(true)
    expect(hasActiveFilters(params({ sort: 'name-asc' }))).toBe(true)
  })
})

describe('type guards and link state', () => {
  it('recognises valid category filters and sort options', () => {
    expect(['all', 'coffee', 'tea', 'equipment'].every(isCategoryFilter)).toBe(true)
    expect(isCategoryFilter('')).toBe(false)
    expect(isCategoryFilter('Coffee')).toBe(false)
    expect(isSortOption('price-asc')).toBe(true)
    expect(isSortOption('cheapest')).toBe(false)
  })

  it('reads the listing query string from link state, ignoring anything else', () => {
    expect(readListingSearch({ listingSearch: '?category=tea' })).toBe('?category=tea')
    expect(readListingSearch({ listingSearch: '' })).toBe('')
    expect(readListingSearch({ listingSearch: 'https://evil.example' })).toBe('')
    expect(readListingSearch({ listingSearch: 42 })).toBe('')
    expect(readListingSearch(null)).toBe('')
    expect(readListingSearch(undefined)).toBe('')
  })
})
