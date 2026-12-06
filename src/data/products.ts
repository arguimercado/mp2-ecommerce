export type Product = {
  id: number
  name: string
  category: string
  price: number
  image: string
  inStock: boolean
}

// Placeholder catalogue until a real API is wired up.
const products: Product[] = [
  { id: 1, name: 'Wireless Headphones', category: 'Audio', price: 129.99, image: 'https://picsum.photos/seed/headphones/400/300', inStock: true },
  { id: 2, name: 'Mechanical Keyboard', category: 'Accessories', price: 89.5, image: 'https://picsum.photos/seed/keyboard/400/300', inStock: true },
  { id: 3, name: 'Smart Watch', category: 'Wearables', price: 199.0, image: 'https://picsum.photos/seed/watch/400/300', inStock: false },
  { id: 4, name: 'Portable Speaker', category: 'Audio', price: 59.99, image: 'https://picsum.photos/seed/speaker/400/300', inStock: true },
  { id: 5, name: '4K Monitor', category: 'Displays', price: 349.0, image: 'https://picsum.photos/seed/monitor/400/300', inStock: true },
  { id: 6, name: 'Ergonomic Mouse', category: 'Accessories', price: 39.99, image: 'https://picsum.photos/seed/mouse/400/300', inStock: true },
]

export async function getProducts(): Promise<Product[]> {
  return products
}
