import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { isCategoryFilter, isSortOption } from '@/lib/listing'
import { TAP_TARGET } from '@/lib/tap-target'
import { cn } from '@/lib/utils'
import { CATEGORIES, CATEGORY_LABELS } from '@/types/product'
import { MAX_SEARCH_LENGTH, SORT_LABELS, SORT_OPTIONS, type ListingParams } from '@/types/listing'

export interface ListingToolbarProps {
  params: ListingParams
  /** Called with the full next settings whenever one control changes. */
  onChange: (next: ListingParams) => void
}

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All' },
  ...CATEGORIES.map((category) => ({ value: category, label: CATEGORY_LABELS[category] })),
]

/** Search, category filter and sort for the listing (BR-04, BR-05, BR-07). */
export function ListingToolbar({ params, onChange }: ListingToolbarProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Search products by name"
          placeholder="Search coffee, tea or gear…"
          maxLength={MAX_SEARCH_LENGTH}
          value={params.query}
          onChange={(event) => onChange({ ...params, query: event.target.value.slice(0, MAX_SEARCH_LENGTH) })}
          className={cn('pl-9', TAP_TARGET)}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Scrolls inside its own strip on narrow screens, never the whole page (AC-19). */}
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <ToggleGroup
            type="single"
            variant="outline"
            aria-label="Filter by category"
            value={params.category}
            onValueChange={(value) => {
              // Radix sends '' when the active item is clicked again; keep the current filter.
              if (isCategoryFilter(value)) onChange({ ...params, category: value })
            }}
          >
            {CATEGORY_OPTIONS.map((option) => (
              <ToggleGroupItem key={option.value} value={option.value} className={cn('px-3', TAP_TARGET)}>
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <Select
          value={params.sort}
          onValueChange={(value) => {
            if (isSortOption(value)) onChange({ ...params, sort: value })
          }}
        >
          <SelectTrigger aria-label="Sort products" className={cn('w-full sm:w-52', TAP_TARGET)}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option} value={option} className="min-h-11 sm:min-h-8">
                {SORT_LABELS[option]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
