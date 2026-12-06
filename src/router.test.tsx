import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useCartStore } from '@/store/cart'
import { renderRoute } from '@/test/render-route'

beforeEach(() => {
  useCartStore.setState({ lines: [] })
})

describe('router: each path renders its page', () => {
  it.each([
    ['/', /coffee, tea & brewing gear/i, '/products'],
    ['/products', /coffee, tea & brewing gear/i, '/products'],
    ['/products/sagada-heirloom', 'Sagada Heirloom', '/products/sagada-heirloom'],
    ['/products/unknown-blend', 'Product not found', '/products/unknown-blend'],
    ['/cart', 'Your cart is empty', '/cart'],
    ['/checkout/now', 'Page not found', '/checkout/now'],
  ])('%s → h1 %s', async (path, heading, expectedPath) => {
    const { router } = renderRoute(path)
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(expectedPath)
  })

  it('every page shares the layout with the brand and cart link', async () => {
    for (const path of ['/products', '/products/french-press', '/cart', '/nope']) {
      const { unmount } = renderRoute(path)
      expect(await screen.findByRole('link', { name: /brew & leaf/i })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: /^cart,/i })).toHaveAttribute('href', '/cart')
      unmount()
    }
  })
})
