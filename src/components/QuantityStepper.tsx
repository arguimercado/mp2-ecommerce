import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MIN_QUANTITY_PER_LINE } from '@/types/cart'
import { TAP_TARGET_ICON } from '@/lib/tap-target'
import { cn } from '@/lib/utils'

export interface QuantityStepperProps {
  quantity: number
  /** Used in the buttons' accessible names, e.g. "Increase quantity of Sagada Heirloom". */
  productName: string
  onIncrement: () => void
  onDecrement: () => void
  className?: string
}

/**
 * − / quantity / + control (BR-12). Decrease is disabled at 1 because removal is a
 * separate action (AC-13). Increase stays enabled at the limit so the caller can
 * explain the limit when pressed (AC-12).
 */
export function QuantityStepper({ quantity, productName, onIncrement, onDecrement, className }: QuantityStepperProps) {
  return (
    <div className={cn('inline-flex items-center gap-1', className)} role="group" aria-label={`Quantity of ${productName}`}>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className={TAP_TARGET_ICON}
        onClick={onDecrement}
        disabled={quantity <= MIN_QUANTITY_PER_LINE}
        aria-label={`Decrease quantity of ${productName}`}
      >
        <Minus />
      </Button>
      <output className="w-8 text-center text-sm font-medium tabular-nums" aria-live="polite">
        {quantity}
      </output>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className={TAP_TARGET_ICON}
        onClick={onIncrement}
        aria-label={`Increase quantity of ${productName}`}
      >
        <Plus />
      </Button>
    </div>
  )
}
