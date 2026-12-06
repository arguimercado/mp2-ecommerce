import { Link } from 'react-router-dom'
import { ShoppingCart } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useCartItemCount } from '@/store/cart'
import { TAP_TARGET_ICON } from '@/lib/tap-target'
import { cartLabel } from '@/components/cart-feedback'

/** Header cart link showing the total units; no count when empty (BR-14, AC-10, AC-18). */
export function CartBadge() {
  const count = useCartItemCount()

  return (
    <Button asChild variant="ghost" size="icon" className={`relative ${TAP_TARGET_ICON}`}>
      <Link to="/cart" aria-label={cartLabel(count)}>
        <ShoppingCart aria-hidden="true" className="size-5" />
        {count > 0 && (
          <Badge
            aria-hidden="true"
            data-testid="cart-count"
            className="absolute -top-1 -right-1 h-5 min-w-5 px-1 tabular-nums"
          >
            {count > 99 ? '99+' : count}
          </Badge>
        )}
      </Link>
    </Button>
  )
}
