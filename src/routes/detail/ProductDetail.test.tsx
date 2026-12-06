import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { useCartStore } from '@/store/cart'
import { renderRoute } from '@/test/render-route'

beforeEach(() => {
  useCartStore.setState({ lines: [] })
})

describe('ProductDetail page', () => {
  it('beverage shows origin and tasting notes (AC-08)', async () => {
    renderRoute('/products/ethiopia-yirgacheffe')

    expect(await screen.findByRole('heading', { level: 1, name: 'Ethiopia Yirgacheffe' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /yirgacheffe/i })).toBeInTheDocument()
    expect(screen.getByText('₱720.00')).toBeInTheDocument()
    expect(screen.getByText(/250 g/)).toBeInTheDocument()
    expect(screen.getByText('In stock')).toBeInTheDocument()
    expect(screen.getByText(/famous for its delicate body/)).toBeInTheDocument()
    expect(screen.getByText('Origin')).toBeInTheDocument()
    expect(screen.getByText('Yirgacheffe, Ethiopia')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Tasting notes' })).toHaveTextContent(/lemon.*bergamot.*jasmine/)
    expect(screen.getByRole('button', { name: /add to cart/i })).toBeEnabled()
  })

  it('equipment shows no origin or tasting notes (AC-09)', async () => {
    renderRoute('/products/gooseneck-kettle')

    expect(await screen.findByRole('heading', { level: 1, name: 'Gooseneck Pour-Over Kettle' })).toBeInTheDocument()
    expect(screen.queryByText('Origin')).not.toBeInTheDocument()
    expect(screen.queryByText('Tasting notes')).not.toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Tasting notes' })).not.toBeInTheDocument()
  })

  it('shows out-of-stock status and disables adding (BR-09, BR-10)', async () => {
    renderRoute('/products/darjeeling-first-flush')
    await screen.findByRole('heading', { level: 1, name: 'Darjeeling First Flush' })
    expect(screen.getAllByText('Out of stock').length).toBeGreaterThan(0)
    expect(screen.getByRole('button', { name: /out of stock/i })).toBeDisabled()
  })

  it('adds to the cart and stays on the page (AC-11)', async () => {
    const { router } = renderRoute('/products/benguet-arabica')
    await userEvent.click(await screen.findByRole('button', { name: /add to cart/i }))

    expect(await screen.findByText('Added Benguet Arabica to cart')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/products/benguet-arabica')
    expect(screen.getByRole('link', { name: 'Cart, 1 item' })).toBeInTheDocument()
  })

  it('unknown id shows Product not found with a link back', async () => {
    renderRoute('/products/does-not-exist')
    expect(await screen.findByRole('heading', { level: 1, name: 'Product not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse products' })).toHaveAttribute('href', '/products')
  })

  it('Back to products returns to the filtered listing (AC-07)', async () => {
    const { router } = renderRoute('/products?category=tea&q=green&sort=name-asc')
    await userEvent.click(await screen.findByRole('link', { name: 'Japanese Sencha Green Tea' }))
    await screen.findByRole('heading', { level: 1, name: 'Japanese Sencha Green Tea' })

    await userEvent.click(screen.getByRole('link', { name: 'Back to products' }))

    await screen.findByRole('heading', { level: 1, name: /coffee, tea/i })
    expect(router.state.location.search).toBe('?category=tea&q=green&sort=name-asc')
    expect(screen.getByRole('searchbox')).toHaveValue('green')
  })

  it('Back to products goes to the plain listing when opened directly', async () => {
    renderRoute('/products/french-press')
    expect(await screen.findByRole('link', { name: 'Back to products' })).toHaveAttribute('href', '/products')
  })
})
