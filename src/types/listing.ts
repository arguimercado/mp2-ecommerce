import type { Category } from './product'

/** Category filter on the listing: one category or all of them (BR-04). */
export type CategoryFilter = Category | 'all'

/** Sort options on the listing (BR-07). */
export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc'

export const SORT_OPTIONS: readonly SortOption[] = ['featured', 'price-asc', 'price-desc', 'name-asc']

export const SORT_LABELS: Readonly<Record<SortOption, string>> = {
  featured: 'Featured',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  'name-asc': 'Name: A–Z',
}

/** Maximum length of the search text (edge case: very long search). */
export const MAX_SEARCH_LENGTH = 100

/** The listing's view settings, kept in the URL query string (BR-08). */
export interface ListingParams {
  category: CategoryFilter
  /**
   * Search text as typed (max MAX_SEARCH_LENGTH chars). Matching ignores case and
   * surrounding spaces; blank text means "no search" (BR-05).
   */
  query: string
  sort: SortOption
}

export const DEFAULT_LISTING_PARAMS: Readonly<ListingParams> = {
  category: 'all',
  query: '',
  sort: 'featured',
}

/** Router link state from a listing card to a detail page (AC-07). */
export interface ProductLinkState {
  /** The listing's query string, e.g. "?category=tea&q=green". */
  listingSearch: string
}
