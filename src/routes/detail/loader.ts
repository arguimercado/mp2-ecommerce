import type { LoaderFunctionArgs } from 'react-router-dom'
import { getProductById } from '@/data/products'

/** Loads one product; `null` renders "Product not found" rather than an error page. */
export async function productDetailLoader({ params }: LoaderFunctionArgs) {
  const product = params.productId ? await getProductById(params.productId) : null
  return { product }
}
