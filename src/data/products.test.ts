import { describe, expect, it } from 'vitest'
import { CATEGORIES, isBeverage } from '@/types/product'
import { findProduct, getCatalogue, getProductById, getProducts } from './products'

describe('catalogue data (BR-01, BR-02)', () => {
  const catalogue = getCatalogue()

  it('has between 12 and 30 products', () => {
    expect(catalogue.length).toBeGreaterThanOrEqual(12)
    expect(catalogue.length).toBeLessThanOrEqual(30)
  })

  it('uses unique, URL-safe ids', () => {
    const ids = catalogue.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it('has at least 3 products in each of the 3 categories', () => {
    for (const category of CATEGORIES) {
      expect(catalogue.filter((p) => p.category === category).length).toBeGreaterThanOrEqual(3)
    }
  })

  it('has at least 2 out-of-stock products', () => {
    expect(catalogue.filter((p) => !p.inStock).length).toBeGreaterThanOrEqual(2)
  })

  it('gives every product its required fields and a positive price', () => {
    for (const p of catalogue) {
      for (const text of [p.name, p.image, p.imageAlt, p.shortDescription, p.description, p.packSize]) {
        expect(text.trim()).not.toBe('')
      }
      expect(p.price).toBeGreaterThan(0)
    }
  })

  it('gives every coffee/tea an origin and tasting notes, and equipment neither', () => {
    for (const p of catalogue) {
      if (isBeverage(p)) {
        expect(p.origin.trim()).not.toBe('')
        expect(p.tastingNotes.length).toBeGreaterThan(0)
      } else {
        expect(p).not.toHaveProperty('origin')
        expect(p).not.toHaveProperty('tastingNotes')
      }
    }
  })

  it('looks products up by id', async () => {
    expect((await getProductById('ethiopia-yirgacheffe'))?.name).toBe('Ethiopia Yirgacheffe')
    expect(await getProductById('does-not-exist')).toBeNull()
    expect(findProduct('french-press')?.category).toBe('equipment')
  })

  it('returns a copy so callers cannot mutate the catalogue', async () => {
    const list = await getProducts()
    list.pop()
    expect(getCatalogue().length).toBe(list.length + 1)
  })
})
