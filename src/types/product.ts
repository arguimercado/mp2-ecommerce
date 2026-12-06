/** Product categories sold in the shop (BR-01). */
export type Category = 'coffee' | 'tea' | 'equipment'

export const CATEGORIES: readonly Category[] = ['coffee', 'tea', 'equipment']

/** Human-readable category names shown in the UI (BR-01). */
export const CATEGORY_LABELS: Readonly<Record<Category, string>> = {
  coffee: 'Coffee',
  tea: 'Tea',
  equipment: 'Brewing Equipment',
}

/** Fields every product has, whatever its category (BR-02). */
export interface ProductBase {
  /** Unique, URL-safe slug, e.g. "ethiopia-yirgacheffe". */
  id: string
  name: string
  /** Price in Philippine pesos, major units (e.g. 450 = ₱450.00) (BR-03). */
  price: number
  image: string
  imageAlt: string
  /** One-line summary shown on the listing card. */
  shortDescription: string
  /** Full description shown on the detail page. */
  description: string
  /** Pack size label, e.g. "250 g" or "1 unit". */
  packSize: string
  inStock: boolean
}

/** Coffee or tea: also carries origin and tasting notes (BR-02). */
export interface BeverageProduct extends ProductBase {
  category: 'coffee' | 'tea'
  /** Country / region of origin, e.g. "Yirgacheffe, Ethiopia". */
  origin: string
  tastingNotes: string[]
}

/** Brewing equipment: has no origin or tasting notes (BR-02, AC-09). */
export interface EquipmentProduct extends ProductBase {
  category: 'equipment'
}

export type Product = BeverageProduct | EquipmentProduct

/** Narrows a product to a coffee/tea product that has origin and tasting notes. */
export function isBeverage(product: Product): product is BeverageProduct {
  return product.category === 'coffee' || product.category === 'tea'
}
