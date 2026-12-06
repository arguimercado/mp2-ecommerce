import { describe, expect, it } from 'vitest'
import { createOrderReference, type RandomSource } from './order'

describe('createOrderReference (BR-18)', () => {
  it('uses the BL-XXXXXX format', () => {
    expect(createOrderReference(new Set())).toMatch(/^BL-[0-9A-Z]{6}$/)
  })

  it('references are unique across 1,000 calls with a shared set', () => {
    const issued = new Set<string>()
    const refs = Array.from({ length: 1000 }, () => createOrderReference(issued))
    expect(new Set(refs).size).toBe(1000)
    expect(issued.size).toBe(1000)
  })

  it('retries when the random code collides with an issued reference', () => {
    // First code is all "0"s (already issued), the next is all "1"s.
    const values = [...Array<number>(6).fill(0), ...Array<number>(6).fill(1 / 36)]
    const scripted: RandomSource = () => values.shift() ?? 0
    const issued = new Set(['BL-000000'])

    expect(createOrderReference(issued, scripted)).toBe('BL-111111')
    expect(issued.has('BL-111111')).toBe(true)
  })
})
