import { getProducts } from '@/data/products'

export async function productListLoader() {
  return { products: await getProducts() }
}
