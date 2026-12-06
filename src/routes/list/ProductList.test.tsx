import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { getCatalogue } from '@/data/products'
import { useCartStore } from '@/store/cart'
import { renderRoute } from '@/test/render-route'

const catalogue = getCatalogue()

/** Product names in the order the cards appear. */
async function cardNames(): Promise<string[]> {
  const list = await screen.findByRole('list', { name: 'Products' })
  return within(list)
    .getAllByRole('heading', { level: 2 })
    .map((heading) => heading.textContent ?? '')
}

beforeEach(() => {
  useCartStore.setState({ lines: [] })
})

describe('ProductList page', () => {
  it('renders a card per product with name, category, pack size and peso price (AC-01)', async () => {
    renderRoute('/products')

    expect(await cardNames()).toHaveLength(catalogue.length)
    const card = screen.getByRole('heading', { level: 2, name: 'Sagada Heirloom' }).closest('li')
    if (!card) throw new Error('card not found')
    expect(within(card).getByText('Coffee')).toBeInTheDocument()
    expect(within(card).getByText('250 g')).toBeInTheDocument()
    expect(within(card).getByText('₱650.00')).toBeInTheDocument()
    expect(within(card).getByRole('img', { name: /sagada/i })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(`Showing ${catalogue.length} products`)
  })

  it('redirects / to /products', async () => {
    const { router } = renderRoute('/')
    await screen.findByRole('heading', { level: 1, name: /coffee, tea/i })
    expect(router.state.location.pathname).toBe('/products')
  })

  it('out-of-stock card shows badge and disabled add button (AC-02)', async () => {
    renderRoute('/products')
    const heading = await screen.findByRole('heading', { level: 2, name: 'Colombia Huila' })
    const card = heading.closest('li')
    if (!card) throw new Error('card not found')
    expect(within(card).getAllByText('Out of stock').length).toBeGreaterThan(0)
    expect(within(card).getByRole('button', { name: /out of stock/i })).toBeDisabled()
  })

  it('selecting Tea shows only tea and marks Tea selected (AC-03)', async () => {
    const { router } = renderRoute('/products')
    await cardNames()

    await userEvent.click(screen.getByRole('radio', { name: 'Tea' }))

    const teaNames = catalogue.filter((p) => p.category === 'tea').map((p) => p.name)
    expect(await cardNames()).toEqual(teaNames)
    expect(screen.getByRole('radio', { name: 'Tea' })).toHaveAttribute('aria-checked', 'true')
    expect(router.state.location.search).toBe('?category=tea')
  })

  it('search trims and ignores case (AC-04)', async () => {
    renderRoute('/products')
    await cardNames()

    await userEvent.type(screen.getByRole('searchbox', { name: /search products/i }), '  YIRGA ')

    expect(await cardNames()).toEqual(['Ethiopia Yirgacheffe'])
  })

  it('shows empty state and Clear filters resets (AC-05)', async () => {
    const { router } = renderRoute('/products?category=coffee&q=sencha')

    expect(await screen.findByRole('heading', { name: 'No products match your filters' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Showing 0 products')

    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))

    expect(await cardNames()).toHaveLength(catalogue.length)
    expect(router.state.location.search).toBe('')
    expect(screen.getByRole('searchbox')).toHaveValue('')
    expect(screen.getByRole('radio', { name: 'All' })).toHaveAttribute('aria-checked', 'true')
  })

  it('sorts by price low to high from the URL (AC-06)', async () => {
    renderRoute('/products?sort=price-asc')
    const expected = [...catalogue].sort((a, b) => a.price - b.price).map((p) => p.name)
    expect(await cardNames()).toEqual(expected)
    expect(screen.getByRole('combobox', { name: 'Sort products' })).toHaveTextContent('Price: low to high')
  })

  it('state restored from URL (AC-07)', async () => {
    renderRoute('/products?category=tea&q=green&sort=name-asc')

    expect(await cardNames()).toEqual(['Japanese Sencha Green Tea', 'Jasmine Green Pearls'])
    expect(screen.getByRole('radio', { name: 'Tea' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('searchbox')).toHaveValue('green')
    expect(screen.getByRole('combobox', { name: 'Sort products' })).toHaveTextContent('Name: A–Z')
  })

  it('returns to the same filtered listing when going Back from a detail page (AC-07)', async () => {
    const { router } = renderRoute('/products?category=tea&q=green&sort=name-asc')
    await userEvent.click(await screen.findByRole('link', { name: 'Jasmine Green Pearls' }))
    expect(router.state.location.pathname).toBe('/products/jasmine-green-pearls')

    await router.navigate(-1)

    expect(await cardNames()).toEqual(['Japanese Sencha Green Tea', 'Jasmine Green Pearls'])
    expect(router.state.location.search).toBe('?category=tea&q=green&sort=name-asc')
  })

  it('falls back to defaults for invalid URL values', async () => {
    renderRoute('/products?category=snacks&sort=random')
    expect(await cardNames()).toHaveLength(catalogue.length)
    expect(screen.getByRole('radio', { name: 'All' })).toHaveAttribute('aria-checked', 'true')
  })

  it('links each card to its detail page', async () => {
    renderRoute('/products')
    expect(await screen.findByRole('link', { name: 'Glass French Press' })).toHaveAttribute('href', '/products/french-press')
  })
})
