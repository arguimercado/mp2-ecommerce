import { describe, expect, it } from 'vitest'
import { CATEGORIES } from '@/types/product'
import { placeholderImage } from './placeholder-image'

const decode = (uri: string): string => decodeURIComponent(uri.replace('data:image/svg+xml;charset=utf-8,', ''))

describe('placeholderImage', () => {
  it.each(CATEGORIES)('builds a well-formed SVG data URI for %s', (category) => {
    const uri = placeholderImage(category, 0)
    expect(uri.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true)
    const doc = new DOMParser().parseFromString(decode(uri), 'image/svg+xml')
    expect(doc.querySelector('parsererror')).toBeNull()
    expect(doc.documentElement.getAttribute('viewBox')).toBe('0 0 800 600')
  })

  it('varies colours between products of the same category', () => {
    expect(placeholderImage('coffee', 0)).not.toBe(placeholderImage('coffee', 1))
  })

  it('wraps around the palette for large or negative variants', () => {
    expect(() => placeholderImage('tea', 99)).not.toThrow()
    expect(() => placeholderImage('equipment', -3)).not.toThrow()
  })
})
