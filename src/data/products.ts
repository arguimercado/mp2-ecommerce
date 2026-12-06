import { placeholderImage } from '@/lib/placeholder-image'
import type { Product } from '@/types/product'

/**
 * Bundled catalogue (BR-01, BR-02). Order here is the "Featured" sort order (BR-07).
 * Prices are in Philippine pesos (BR-03).
 */
const PRODUCTS: readonly Product[] = [
  // ── Coffee ────────────────────────────────────────────────────────────────
  {
    id: 'benguet-arabica',
    name: 'Benguet Arabica',
    category: 'coffee',
    price: 480,
    image: placeholderImage('coffee', 0),
    imageAlt: 'Bag of Benguet Arabica whole coffee beans',
    shortDescription: 'Highland Arabica with a gentle, chocolatey sweetness.',
    description:
      'Grown above 1,200 m in the Cordillera mountains, these beans are washed and sun-dried by smallholder farms. A medium roast keeps the cup round and sweet, ideal for pour-over or French press.',
    packSize: '250 g',
    inStock: true,
    origin: 'Benguet, Philippines',
    tastingNotes: ['milk chocolate', 'brown sugar', 'red apple'],
  },
  {
    id: 'batangas-barako',
    name: 'Batangas Barako',
    category: 'coffee',
    price: 420,
    image: placeholderImage('coffee', 1),
    imageAlt: 'Dark-roasted Batangas Barako coffee beans',
    shortDescription: 'Bold, smoky Liberica — the classic Filipino strong brew.',
    description:
      'Liberica beans from Batangas, roasted dark for a heavy body and a distinctive aroma. Brew it strong and enjoy it black or with muscovado sugar.',
    packSize: '250 g',
    inStock: true,
    origin: 'Batangas, Philippines',
    tastingNotes: ['dark chocolate', 'smoke', 'jackfruit'],
  },
  {
    id: 'sagada-heirloom',
    name: 'Sagada Heirloom',
    category: 'coffee',
    price: 650,
    image: placeholderImage('coffee', 2),
    imageAlt: 'Light-roasted Sagada heirloom coffee beans in a paper bag',
    shortDescription: 'Small-lot heirloom Arabica with bright, floral acidity.',
    description:
      'A limited small-lot coffee from the terraced slopes of Sagada. Light roasted to highlight its floral aroma and lively acidity — best brewed by hand.',
    packSize: '250 g',
    inStock: true,
    origin: 'Mountain Province, Philippines',
    tastingNotes: ['jasmine', 'orange peel', 'honey'],
  },
  {
    id: 'ethiopia-yirgacheffe',
    name: 'Ethiopia Yirgacheffe',
    category: 'coffee',
    price: 720,
    image: placeholderImage('coffee', 3),
    imageAlt: 'Ethiopia Yirgacheffe coffee beans beside a cup',
    shortDescription: 'Washed Ethiopian classic — citrusy, tea-like and clean.',
    description:
      'Grown at high altitude in the Gedeo zone and fully washed, this coffee is famous for its delicate body and vivid citrus and floral notes.',
    packSize: '250 g',
    inStock: true,
    origin: 'Yirgacheffe, Ethiopia',
    tastingNotes: ['lemon', 'bergamot', 'jasmine'],
  },
  {
    id: 'colombia-huila',
    name: 'Colombia Huila',
    category: 'coffee',
    price: 590,
    image: placeholderImage('coffee', 4),
    imageAlt: 'Colombia Huila medium roast coffee beans',
    shortDescription: 'Balanced and sweet, an easy everyday cup.',
    description:
      'From family farms in Huila, this medium roast balances caramel sweetness with a soft red-fruit acidity. Works for every brew method, including espresso.',
    packSize: '250 g',
    inStock: false,
    origin: 'Huila, Colombia',
    tastingNotes: ['caramel', 'red cherry', 'almond'],
  },
  {
    id: 'mt-apo-espresso-blend',
    name: 'Mt. Apo Espresso Blend',
    category: 'coffee',
    price: 1250,
    image: placeholderImage('coffee', 5),
    imageAlt: 'One-kilo bag of Mt. Apo espresso blend coffee',
    shortDescription: 'Rich espresso blend for milk drinks, in a 1 kg café bag.',
    description:
      'Arabica from the slopes of Mt. Apo blended with a touch of Robusta for crema. Roasted for espresso, it cuts through milk with notes of cocoa and toasted nuts.',
    packSize: '1 kg',
    inStock: true,
    origin: 'Davao, Philippines',
    tastingNotes: ['cocoa', 'hazelnut', 'molasses'],
  },

  // ── Tea ───────────────────────────────────────────────────────────────────
  {
    id: 'japanese-sencha-green',
    name: 'Japanese Sencha Green Tea',
    category: 'tea',
    price: 520,
    image: placeholderImage('tea', 0),
    imageAlt: 'Loose-leaf Japanese sencha green tea in a ceramic dish',
    shortDescription: 'Steamed green tea with a fresh, grassy sweetness.',
    description:
      'First-flush sencha from Shizuoka, steamed to lock in its vivid green colour. Brew at 70–80 °C for a sweet, umami-rich cup.',
    packSize: '100 g',
    inStock: true,
    origin: 'Shizuoka, Japan',
    tastingNotes: ['fresh grass', 'seaweed', 'sweet pea'],
  },
  {
    id: 'jasmine-green-pearls',
    name: 'Jasmine Green Pearls',
    category: 'tea',
    price: 680,
    image: placeholderImage('tea', 1),
    imageAlt: 'Hand-rolled jasmine green tea pearls',
    shortDescription: 'Hand-rolled green tea scented with fresh jasmine blossoms.',
    description:
      'Young green tea leaves are hand-rolled into pearls and layered with jasmine flowers over several nights. The pearls unfurl slowly over multiple infusions.',
    packSize: '100 g',
    inStock: true,
    origin: 'Fujian, China',
    tastingNotes: ['jasmine', 'honeysuckle', 'light melon'],
  },
  {
    id: 'assam-breakfast',
    name: 'Assam Breakfast Tea',
    category: 'tea',
    price: 380,
    image: placeholderImage('tea', 2),
    imageAlt: 'Malty Assam black tea leaves',
    shortDescription: 'Strong, malty black tea that loves a splash of milk.',
    description:
      'A robust second-flush Assam with a full, malty body. Brew it strong for a classic breakfast cup with milk and sugar.',
    packSize: '100 g',
    inStock: true,
    origin: 'Assam, India',
    tastingNotes: ['malt', 'honey', 'toasted bread'],
  },
  {
    id: 'ceylon-earl-grey',
    name: 'Ceylon Earl Grey',
    category: 'tea',
    price: 450,
    image: placeholderImage('tea', 3),
    imageAlt: 'Earl Grey black tea leaves with bergamot',
    shortDescription: 'Ceylon black tea with natural bergamot oil.',
    description:
      'High-grown Ceylon black tea blended with cold-pressed bergamot oil for a bright, citrusy classic. Lovely plain or with a slice of lemon.',
    packSize: '100 g',
    inStock: true,
    origin: 'Nuwara Eliya, Sri Lanka',
    tastingNotes: ['bergamot', 'citrus', 'brisk'],
  },
  {
    id: 'darjeeling-first-flush',
    name: 'Darjeeling First Flush',
    category: 'tea',
    price: 890,
    image: placeholderImage('tea', 4),
    imageAlt: 'Light, greenish Darjeeling first flush tea leaves',
    shortDescription: 'The "champagne of teas" — light, floral and muscatel.',
    description:
      'Spring-harvest Darjeeling with a delicate golden liquor and a famously fragrant muscatel character. Brew lightly and drink without milk.',
    packSize: '50 g',
    inStock: false,
    origin: 'Darjeeling, India',
    tastingNotes: ['muscatel grape', 'wildflower', 'apricot'],
  },

  // ── Brewing equipment ─────────────────────────────────────────────────────
  {
    id: 'ceramic-pour-over-dripper',
    name: 'Ceramic Pour-Over Dripper',
    category: 'equipment',
    price: 950,
    image: placeholderImage('equipment', 0),
    imageAlt: 'White ceramic cone pour-over coffee dripper',
    shortDescription: 'Cone dripper for a clean, bright single cup.',
    description:
      'A heat-retaining ceramic cone with spiral ribs for an even extraction. Fits most mugs and uses standard size-02 paper filters.',
    packSize: '1 unit',
    inStock: true,
  },
  {
    id: 'gooseneck-kettle',
    name: 'Gooseneck Pour-Over Kettle',
    category: 'equipment',
    price: 2450,
    image: placeholderImage('equipment', 1),
    imageAlt: 'Matte black stainless-steel gooseneck kettle',
    shortDescription: 'Precise, steady pour for hand-brewed coffee and tea.',
    description:
      'A 1-litre stainless-steel kettle with a slim gooseneck spout for full control over flow rate. Works on gas, electric and induction stoves.',
    packSize: '1 unit',
    inStock: true,
  },
  {
    id: 'french-press',
    name: 'Glass French Press',
    category: 'equipment',
    price: 1290,
    image: placeholderImage('equipment', 2),
    imageAlt: 'Glass French press with a stainless-steel frame',
    shortDescription: 'Full-bodied coffee or loose-leaf tea, no filters needed.',
    description:
      'A 600 ml borosilicate glass press with a four-layer stainless mesh filter. Brews 3–4 cups of rich coffee, or steeps loose-leaf tea.',
    packSize: '1 unit',
    inStock: true,
  },
  {
    id: 'hand-burr-grinder',
    name: 'Hand Burr Grinder',
    category: 'equipment',
    price: 3200,
    image: placeholderImage('equipment', 3),
    imageAlt: 'Stainless-steel manual burr coffee grinder',
    shortDescription: 'Consistent grind, from espresso-fine to press-coarse.',
    description:
      'Stainless conical burrs with stepped adjustment give a uniform grind for every brew method. Compact enough to travel with.',
    packSize: '1 unit',
    inStock: false,
  },
  {
    id: 'glass-tea-infuser-mug',
    name: 'Glass Tea Infuser Mug',
    category: 'equipment',
    price: 690,
    image: placeholderImage('equipment', 4),
    imageAlt: 'Double-walled glass mug with a removable tea infuser',
    shortDescription: 'Double-walled mug with a removable fine-mesh infuser.',
    description:
      'Steep loose-leaf tea directly in your mug, then lift the infuser out. The double wall keeps tea hot and hands cool. Holds 350 ml.',
    packSize: '1 unit',
    inStock: true,
  },
]

/** All products, in "Featured" order. Async so a real API can replace it later. */
export async function getProducts(): Promise<Product[]> {
  return [...PRODUCTS]
}

/** One product by id, or null if it doesn't exist. */
export async function getProductById(id: string): Promise<Product | null> {
  return findProduct(id)
}

/** Synchronous lookup, used by the cart to price lines from the live catalogue (BR-15). */
export function findProduct(id: string): Product | null {
  return PRODUCTS.find((product) => product.id === id) ?? null
}

/** Synchronous snapshot of the catalogue, for derived cart data. */
export function getCatalogue(): readonly Product[] {
  return PRODUCTS
}
