import { Link, useLocation } from 'react-router-dom'
import { AddToCartButton } from '@/components/AddToCartButton'
import { Price } from '@/components/Price'
import { ProductImage } from '@/components/ProductImage'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { CATEGORY_LABELS, type Product } from '@/types/product'
import type { ProductLinkState } from '@/types/listing'

export interface ProductCardProps {
  product: Product
}

/** Listing card: image, category, name, pack size, price and add-to-cart (AC-01, AC-02). */
export function ProductCard({ product }: ProductCardProps) {
  const { search } = useLocation()
  const to = `/products/${product.id}`
  const linkState: ProductLinkState = { listingSearch: search }

  return (
    <Card className="h-full gap-0 pt-0 transition-shadow hover:shadow-md">
      {/* Image link is skipped in the tab order (the title link is the keyboard target) but keeps its alt text. */}
      <Link to={to} state={linkState} tabIndex={-1}>
        <ProductImage src={product.image} alt={product.imageAlt} className="aspect-4/3 w-full" />
      </Link>

      <CardHeader className="gap-1 pt-4">
        <CardDescription className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium tracking-wide uppercase">{CATEGORY_LABELS[product.category]}</span>
          {!product.inStock && <Badge variant="destructive">Out of stock</Badge>}
        </CardDescription>
        <CardTitle className="text-base sm:text-lg">
          <h2>
            <Link
              to={to}
              state={linkState}
              className="inline-flex min-h-11 items-center rounded-sm outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 sm:min-h-0"
            >
              {product.name}
            </Link>
          </h2>
        </CardTitle>
        <p className="line-clamp-2 text-sm text-muted-foreground">{product.shortDescription}</p>
      </CardHeader>

      <CardContent className="mt-auto flex items-baseline justify-between gap-2 pt-4">
        <Price amount={product.price} className="text-xl font-semibold" />
        <span className="text-sm text-muted-foreground">{product.packSize}</span>
      </CardContent>

      <CardFooter className="pt-4">
        <AddToCartButton product={product} className="w-full" />
      </CardFooter>
    </Card>
  )
}
