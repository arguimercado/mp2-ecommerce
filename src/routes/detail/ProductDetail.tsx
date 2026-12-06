import { Link, useLoaderData, useLocation } from 'react-router-dom'
import { ArrowLeft, PackageX } from 'lucide-react'
import { AddToCartButton } from '@/components/AddToCartButton'
import { EmptyState } from '@/components/EmptyState'
import { Price } from '@/components/Price'
import { ProductImage } from '@/components/ProductImage'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { readListingSearch } from '@/lib/listing'
import { TAP_TARGET } from '@/lib/tap-target'
import { CATEGORY_LABELS, isBeverage } from '@/types/product'
import type { productDetailLoader } from './loader'

export default function ProductDetail() {
  const { product } = useLoaderData<typeof productDetailLoader>()
  const { state } = useLocation()
  // Return to the same filtered listing the shopper came from (AC-07).
  const backTo = `/products${readListingSearch(state)}`

  const backLink = (
    <Button asChild variant="ghost" className={`-ml-2.5 ${TAP_TARGET}`}>
      <Link to={backTo}>
        <ArrowLeft aria-hidden="true" />
        Back to products
      </Link>
    </Button>
  )

  if (!product) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <EmptyState
          icon={PackageX}
          headingLevel={1}
          title="Product not found"
          description="This product doesn't exist or is no longer available."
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
    <article className="mx-auto max-w-6xl px-4 py-4 sm:px-6 sm:py-8">
      <div className="mb-4">{backLink}</div>

      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        <ProductImage
          src={product.image}
          alt={product.imageAlt}
          loading="eager"
          className="aspect-4/3 w-full rounded-xl ring-1 ring-foreground/10"
        />

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {CATEGORY_LABELS[product.category]}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{product.name}</h1>
            <div className="flex flex-wrap items-center gap-3">
              <Price amount={product.price} className="text-2xl font-semibold" />
              <span className="text-muted-foreground">· {product.packSize}</span>
              {product.inStock ? (
                <Badge variant="secondary">In stock</Badge>
              ) : (
                <Badge variant="destructive">Out of stock</Badge>
              )}
            </div>
          </div>

          <p className="leading-relaxed text-muted-foreground">{product.description}</p>

          {/* Origin and tasting notes exist only for coffee and tea (BR-02, AC-09). */}
          {isBeverage(product) && (
            <>
              <Separator />
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
                <dt className="font-medium">Origin</dt>
                <dd className="text-muted-foreground">{product.origin}</dd>
                <dt className="font-medium">Tasting notes</dt>
                <dd>
                  <ul className="flex flex-wrap gap-1.5" aria-label="Tasting notes">
                    {product.tastingNotes.map((note) => (
                      <li key={note}>
                        <Badge variant="outline" className="capitalize">
                          {note}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                </dd>
              </dl>
            </>
          )}

          <Separator />
          <AddToCartButton product={product} size="lg" className="w-full sm:w-auto sm:self-start" />
        </div>
      </div>
    </article>
  )
}
