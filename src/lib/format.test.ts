import { describe, expect, it } from 'vitest'
import { formatPrice } from './format'

describe('formatPrice (BR-03, AC-01)', () => {
  it.each([
    [450, '₱450.00'],
    [1300, '₱1,300.00'],
    [1780, '₱1,780.00'],
    [0.5, '₱0.50'],
    [0, '₱0.00'],
    [1234567.891, '₱1,234,567.89'],
  ])('formats %d as %s', (amount, expected) => {
    expect(formatPrice(amount)).toBe(expected)
  })

  it('rounds only for display', () => {
    const subtotal = 0.1 + 0.2 // 0.30000000000000004
    expect(formatPrice(subtotal)).toBe('₱0.30')
  })
})
