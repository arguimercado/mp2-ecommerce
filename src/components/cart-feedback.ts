import { toast } from 'sonner'
import { MAX_QUANTITY_PER_LINE, type AddToCartResult } from '@/types/cart'

/** Shown when a line is already at the per-item limit (BR-12, AC-12). */
export const LIMIT_MESSAGE = `You can add up to ${MAX_QUANTITY_PER_LINE} of each item.`

export const addedMessage = (productName: string): string => `Added ${productName} to cart`

/** Shows the toast that matches an add/increment outcome (AC-11, AC-12). */
export function notifyAddResult(result: AddToCartResult, productName: string): void {
  switch (result) {
    case 'added':
      toast.success(addedMessage(productName))
      break
    case 'limit-reached':
      toast.warning(LIMIT_MESSAGE)
      break
    case 'unavailable':
      toast.error(`${productName} is out of stock.`)
      break
  }
}

/** "Cart, 3 items" — the count is in the accessible name, not only in colour (BR-14). */
export function cartLabel(count: number): string {
  if (count === 0) return 'Cart, empty'
  return `Cart, ${count} ${count === 1 ? 'item' : 'items'}`
}
