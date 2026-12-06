import { act, render, screen } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { useCartStore } from '@/store/cart'
import NotFound from './NotFound'
import RootLayout from './RootLayout'

function renderLayout(path = '/') {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        Component: RootLayout,
        children: [
          { index: true, element: <p>Home content</p> },
          { path: '*', Component: NotFound },
        ],
      },
    ],
    { initialEntries: [path] },
  )
  return render(<RouterProvider router={router} />)
}

beforeEach(() => {
  useCartStore.setState({ lines: [] })
})

describe('RootLayout', () => {
  it('shows the brand linking to the listing and renders the page content', () => {
    renderLayout()
    expect(screen.getByRole('link', { name: /brew & leaf/i })).toHaveAttribute('href', '/products')
    expect(screen.getByText('Home content')).toBeInTheDocument()
  })

  it('badge hidden at 0, shows N (BR-14, AC-10, AC-18)', () => {
    renderLayout()
    expect(screen.getByRole('link', { name: 'Cart, empty' })).toBeInTheDocument()
    expect(screen.queryByTestId('cart-count')).not.toBeInTheDocument()

    act(() => {
      useCartStore.setState({
        lines: [
          { productId: 'sagada-heirloom', quantity: 2 },
          { productId: 'french-press', quantity: 1 },
        ],
      })
    })
    expect(screen.getByRole('link', { name: 'Cart, 3 items' })).toBeInTheDocument()
    expect(screen.getByTestId('cart-count')).toHaveTextContent('3')

    act(() => {
      useCartStore.setState({ lines: [] })
    })
    expect(screen.queryByTestId('cart-count')).not.toBeInTheDocument()
  })

  it('offers a skip link to the main content', () => {
    renderLayout()
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main')
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main')
  })
})

describe('NotFound', () => {
  it('shows a friendly message with a link back to the listing', () => {
    renderLayout('/no/such/page')
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse products' })).toHaveAttribute('href', '/products')
  })
})
