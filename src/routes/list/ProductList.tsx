import { useLoaderData } from 'react-router-dom'
import { ShoppingCart } from 'lucide-react'
import { CATEGORY_LABELS, type Product } from '@/types/product'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export default function ProductList() {
  const { products } = useLoaderData() as { products: Product[] }

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">Products</h1>

      {products.length === 0 ? (
        <p className="text-muted-foreground">No products available.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <li key={product.id}>
              <Card className="h-full overflow-hidden pt-0 transition-shadow hover:shadow-lg">
                <img
                  src={product.image}
                  alt={product.imageAlt}
                  loading="lazy"
                  className="aspect-4/3 w-full object-cover"
                />
                <CardHeader>
                  <CardDescription className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wide">{CATEGORY_LABELS[product.category]}</span>
                    {!product.inStock && <Badge variant="destructive">Out of stock</Badge>}
                  </CardDescription>
                  <CardTitle className="text-lg">{product.name}</CardTitle>
                </CardHeader>
                <CardContent className="mt-auto">
                  <span className="text-xl font-semibold">{currency.format(product.price)}</span>
                </CardContent>
                <CardFooter>
                  <Button className="w-full" disabled={!product.inStock}>
                    <ShoppingCart />
                    Add to cart
                  </Button>
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
