import { ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { notifyAddResult } from '@/components/cart-feedback'
import { useCartStore } from '@/store/cart'
import { TAP_TARGET } from '@/lib/tap-target'
import { cn } from '@/lib/utils'
import type { Product } from '@/types/product'

export interface AddToCartButtonProps {
  product: Product
  size?: 'default' | 'lg'
  className?: string
}

/**
 * Adds one unit and confirms with a toast, without leaving the page (AC-11).
 * Disabled for out-of-stock products (BR-10, AC-02).
 */
export function AddToCartButton({ product, size = 'default', className }: AddToCartButtonProps) {
  const addItem = useCartStore((state) => state.addItem)

  return (
    <Button
      type="button"
      size={size}
      className={cn(TAP_TARGET, className)}
      disabled={!product.inStock}
      onClick={() => notifyAddResult(addItem(product), product.name)}
    >
      <ShoppingCart aria-hidden="true" />
      {product.inStock ? 'Add to cart' : 'Out of stock'}
      <span className="sr-only">: {product.name}</span>
    </Button>
  )
}
