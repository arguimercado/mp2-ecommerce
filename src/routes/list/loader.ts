import type { ShouldRevalidateFunctionArgs } from 'react-router-dom'
import { getProducts } from '@/data/products'

export async function productListLoader() {
  return { products: await getProducts() }
}

/**
 * The catalogue doesn't depend on the query string, so filter/search/sort changes
 * skip the loader. This keeps URL updates instant, so no keystrokes are lost while typing.
 */
export function productListShouldRevalidate({ currentUrl, nextUrl, defaultShouldRevalidate }: ShouldRevalidateFunctionArgs): boolean {
  return currentUrl.pathname !== nextUrl.pathname && defaultShouldRevalidate
}
