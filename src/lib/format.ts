const pesoFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/**
 * Formats an amount in Philippine pesos, e.g. 1780 → "₱1,780.00" (BR-03).
 * Rounding happens here, for display only; callers keep unrounded values.
 */
export function formatPrice(amount: number): string {
  return pesoFormatter.format(amount)
}
