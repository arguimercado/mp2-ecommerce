import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag, Trash2 } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { Price } from '@/components/Price'
import { ProductImage } from '@/components/ProductImage'
import { QuantityStepper } from '@/components/QuantityStepper'
import { notifyAddResult } from '@/components/cart-feedback'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useCartStore, useCartSummary } from '@/store/cart'
import { TAP_TARGET } from '@/lib/tap-target'
import { cn } from '@/lib/utils'
import type { CartLineView, OrderConfirmation as OrderConfirmationData } from '@/types/cart'
import { OrderConfirmation } from './OrderConfirmation'

interface CartLineItemProps {
  line: CartLineView
}

function CartLineItem({ line }: CartLineItemProps) {
  const { product, quantity, lineTotal } = line
  const increment = useCartStore((state) => state.increment)
  const decrement = useCartStore((state) => state.decrement)
  const remove = useCartStore((state) => state.remove)

  return (
    <Card size="sm">
      <CardContent className="flex gap-3 sm:gap-4">
        <Link to={`/products/${product.id}`} tabIndex={-1} className="shrink-0">
          <ProductImage src={product.image} alt={product.imageAlt} className="size-20 rounded-lg sm:size-24" />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="font-medium">
              <Link to={`/products/${product.id}`} className="inline-flex min-h-11 items-center rounded-sm outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 sm:min-h-0">
                {product.name}
              </Link>
            </h2>
            <p className="text-sm text-muted-foreground">
              {product.packSize} · <Price amount={product.price} /> each
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end sm:gap-4">
            <QuantityStepper
              quantity={quantity}
              productName={product.name}
              onIncrement={() => {
                const result = increment(product.id)
                // Only the limit needs explaining here; the new quantity is already visible (AC-12).
                if (result !== 'added') notifyAddResult(result, product.name)
              }}
              onDecrement={() => decrement(product.id)}
            />
            <Price amount={lineTotal} className="w-24 text-right font-semibold" />
            <Button
              type="button"
              variant="ghost"
              className={cn('text-muted-foreground', TAP_TARGET)}
              onClick={() => remove(product.id)}
              aria-label={`Remove ${product.name}`}
            >
              <Trash2 aria-hidden="true" />
              Remove
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function CartPage() {
  const summary = useCartSummary()
  const checkout = useCartStore((state) => state.checkout)
  const [confirmation, setConfirmation] = useState<OrderConfirmationData | null>(null)

  const placeOrder = () => {
    // checkout() returns null for an empty cart, so a second rapid click does nothing (BR-17).
    const result = checkout()
    if (result) setConfirmation(result)
  }

  if (confirmation) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <OrderConfirmation confirmation={confirmation} />
      </section>
    )
  }

  if (summary.lines.length === 0) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <EmptyState
          icon={ShoppingBag}
          headingLevel={1}
          title="Your cart is empty"
          description="Find a coffee, tea or brewing tool you'll love."
          action={
            <Button asChild className={TAP_TARGET}>
              <Link to="/products">Browse products</Link>
            </Button>
          }
        />
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight sm:text-3xl">Your cart</h1>

      <div className="grid gap-6 lg:grid-cols-3">
        <ul aria-label="Cart items" className="flex flex-col gap-3 lg:col-span-2">
          {summary.lines.map((line) => (
            <li key={line.product.id}>
              <CartLineItem line={line} />
            </li>
          ))}
        </ul>

        <Card className="h-fit lg:sticky lg:top-20">
          <CardHeader>
            <CardTitle>
              <h2>Order summary</h2>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-[1fr_auto] gap-y-2 text-sm">
              <dt className="text-muted-foreground">Items</dt>
              <dd className="text-right tabular-nums" data-testid="cart-item-count">
                {summary.itemCount}
              </dd>
            </dl>
            <Separator className="my-3" />
            <dl className="grid grid-cols-[1fr_auto] text-base font-semibold">
              <dt>Subtotal</dt>
              <dd data-testid="cart-subtotal">
                <Price amount={summary.subtotal} />
              </dd>
            </dl>
          </CardContent>
          <CardFooter className="flex-col items-stretch gap-2">
            <Button type="button" size="lg" className={TAP_TARGET} onClick={placeOrder}>
              Place order
            </Button>
            <p className="text-center text-xs text-muted-foreground">Demo store — no payment is taken.</p>
          </CardFooter>
        </Card>
      </div>
    </section>
  )
}
