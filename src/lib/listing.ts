import { CATEGORIES, type Category, type Product } from '@/types/product'
import {
  DEFAULT_LISTING_PARAMS,
  MAX_SEARCH_LENGTH,
  SORT_OPTIONS,
  type CategoryFilter,
  type ListingParams,
  type SortOption,
} from '@/types/listing'

/** Query-string keys for the listing's view settings (BR-08). */
export const LISTING_QUERY_KEYS = { category: 'category', query: 'q', sort: 'sort' } as const

function isCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value)
}

/** Type guard for values coming from the category toggle or the URL. */
export function isCategoryFilter(value: string): value is CategoryFilter {
  return value === 'all' || isCategory(value)
}

/** Type guard for values coming from the sort select or the URL. */
export function isSortOption(value: string): value is SortOption {
  return (SORT_OPTIONS as readonly string[]).includes(value)
}

/**
 * Reads the listing query string passed to the detail page in link state, so
 * "Back to products" returns to the same filtered view (AC-07). Anything else → ''.
 */
export function readListingSearch(state: unknown): string {
  if (typeof state !== 'object' || state === null || !('listingSearch' in state)) return ''
  const { listingSearch } = state
  return typeof listingSearch === 'string' && listingSearch.startsWith('?') ? listingSearch : ''
}

/**
 * Reads view settings from the URL. Unknown or missing values fall back to the
 * defaults; search text is capped at MAX_SEARCH_LENGTH characters (edge cases).
 */
export function parseListingParams(searchParams: URLSearchParams): ListingParams {
  const rawCategory = searchParams.get(LISTING_QUERY_KEYS.category) ?? ''
  const rawSort = searchParams.get(LISTING_QUERY_KEYS.sort) ?? ''
  const rawQuery = searchParams.get(LISTING_QUERY_KEYS.query) ?? ''

  const category: CategoryFilter = isCategory(rawCategory) ? rawCategory : DEFAULT_LISTING_PARAMS.category
  const sort: SortOption = isSortOption(rawSort) ? rawSort : DEFAULT_LISTING_PARAMS.sort

  return { category, query: rawQuery.slice(0, MAX_SEARCH_LENGTH), sort }
}

/** Writes view settings to a query string, leaving out defaults so URLs stay clean. */
export function toSearchParams(params: ListingParams): URLSearchParams {
  const searchParams = new URLSearchParams()
  if (params.category !== DEFAULT_LISTING_PARAMS.category) {
    searchParams.set(LISTING_QUERY_KEYS.category, params.category)
  }
  if (params.query.trim() !== '') {
    searchParams.set(LISTING_QUERY_KEYS.query, params.query.slice(0, MAX_SEARCH_LENGTH))
  }
  if (params.sort !== DEFAULT_LISTING_PARAMS.sort) {
    searchParams.set(LISTING_QUERY_KEYS.sort, params.sort)
  }
  return searchParams
}

/** True when any setting differs from the defaults (drives "Clear filters"). */
export function hasActiveFilters(params: ListingParams): boolean {
  return (
    params.category !== DEFAULT_LISTING_PARAMS.category ||
    params.query.trim() !== '' ||
    params.sort !== DEFAULT_LISTING_PARAMS.sort
  )
}

const nameCollator = new Intl.Collator('en', { sensitivity: 'base', numeric: true })

const comparators: Record<Exclude<SortOption, 'featured'>, (a: Product, b: Product) => number> = {
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  'name-asc': (a, b) => nameCollator.compare(a.name, b.name),
}

/**
 * Filters by category AND name search, then sorts (BR-04 to BR-07).
 * Returns a new array; the sort is stable, so ties keep catalogue order.
 */
export function applyListing(products: readonly Product[], params: ListingParams): Product[] {
  const needle = params.query.trim().toLowerCase()

  const filtered = products.filter(
    (product) =>
      (params.category === 'all' || product.category === params.category) &&
      (needle === '' || product.name.toLowerCase().includes(needle)),
  )

  return params.sort === 'featured' ? filtered : filtered.sort(comparators[params.sort])
}
