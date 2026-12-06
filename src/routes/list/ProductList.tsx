import { useMemo } from 'react'
import { useLoaderData, useSearchParams } from 'react-router-dom'
import { PackageOpen, SearchX } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { ListingToolbar } from '@/components/ListingToolbar'
import { ProductCard } from '@/components/ProductCard'
import { Button } from '@/components/ui/button'
import { applyListing, hasActiveFilters, parseListingParams, toSearchParams } from '@/lib/listing'
import { TAP_TARGET } from '@/lib/tap-target'
import type { ListingParams } from '@/types/listing'
import type { productListLoader } from './loader'

export default function ProductList() {
  const { products } = useLoaderData<typeof productListLoader>()
  const [searchParams, setSearchParams] = useSearchParams()

  // Filter, search and sort live in the URL so reload, Back and shared links restore them (BR-08).
  const params = useMemo(() => parseListingParams(searchParams), [searchParams])
  const visible = useMemo(() => applyListing(products, params), [products, params])

  // `replace` keeps typing and filter changes from piling up history entries;
  // the current settings are still in the URL when coming Back from a detail page.
  const updateParams = (next: ListingParams) => setSearchParams(toSearchParams(next), { replace: true })
  const clearFilters = () => setSearchParams(new URLSearchParams(), { replace: true })

  return (
    <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Coffee, tea &amp; brewing gear</h1>
        <p className="text-muted-foreground">Specialty beans, loose-leaf teas and the tools to brew them.</p>
      </div>

      {products.length === 0 ? (
        <EmptyState icon={PackageOpen} title="No products available" description="Please check back soon." />
      ) : (
        <>
          <ListingToolbar params={params} onChange={updateParams} />

          <p className="mt-4 mb-4 text-sm text-muted-foreground" role="status" aria-live="polite">
            {visible.length === 1 ? 'Showing 1 product' : `Showing ${visible.length} products`}
          </p>

          {visible.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No products match your filters"
              description="Try a different search or category."
              action={
                hasActiveFilters(params) && (
                  <Button variant="outline" className={TAP_TARGET} onClick={clearFilters}>
                    Clear filters
                  </Button>
                )
              }
            />
          ) : (
            <ul aria-label="Products" className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
              {visible.map((product) => (
                <li key={product.id}>
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  )
}
