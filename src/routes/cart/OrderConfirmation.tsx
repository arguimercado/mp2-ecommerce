import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { CircleCheck } from 'lucide-react'
import { Price } from '@/components/Price'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { TAP_TARGET } from '@/lib/tap-target'
import type { OrderConfirmation as OrderConfirmationData } from '@/types/cart'

export interface OrderConfirmationProps {
  confirmation: OrderConfirmationData
}

/** Mock order confirmation shown in place of the cart after checkout (BR-18, AC-18). */
export function OrderConfirmation({ confirmation }: OrderConfirmationProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Move focus to the confirmation so keyboard and screen-reader users hear the result.
  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader className="items-center text-center">
        <CircleCheck aria-hidden="true" className="mx-auto mb-2 size-12 text-primary" />
        <CardTitle className="text-xl">
          <h1 ref={headingRef} tabIndex={-1} className="outline-none">
            Order placed
          </h1>
        </CardTitle>
        <CardDescription>Thanks for shopping with Brew &amp; Leaf! This is a demo store — no payment was taken.</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-[1fr_auto] gap-y-2 text-sm">
          <dt className="text-muted-foreground">Order reference</dt>
          <dd className="font-mono font-medium">{confirmation.reference}</dd>
          <dt className="text-muted-foreground">Items</dt>
          <dd className="text-right tabular-nums">{confirmation.itemCount}</dd>
        </dl>
        <Separator className="my-3" />
        <dl className="grid grid-cols-[1fr_auto] text-base font-semibold">
          <dt>Subtotal</dt>
          <dd>
            <Price amount={confirmation.subtotal} />
          </dd>
        </dl>
      </CardContent>
      <CardFooter>
        <Button asChild className={`w-full ${TAP_TARGET}`}>
          <Link to="/products">Continue shopping</Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
