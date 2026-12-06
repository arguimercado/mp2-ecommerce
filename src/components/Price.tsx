import { cn } from '@/lib/utils'
import { formatPrice } from '@/lib/format'

export interface PriceProps {
  /** Amount in Philippine pesos. */
  amount: number
  className?: string
}

/** A peso amount, e.g. "₱1,780.00" (BR-03). */
export function Price({ amount, className }: PriceProps) {
  return <span className={cn('tabular-nums', className)}>{formatPrice(amount)}</span>
}
