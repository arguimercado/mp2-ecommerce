import type { ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { Toaster } from '@/components/ui/sonner'
import { findProduct } from '@/data/products'
import { useCartStore } from '@/store/cart'
import type { Product } from '@/types/product'
import { AddToCartButton } from './AddToCartButton'
import { CartBadge } from './CartBadge'
import { LIMIT_MESSAGE, cartLabel } from './cart-feedback'

function product(id: string): Product {
  const found = findProduct(id)
  if (!found) throw new Error(`missing fixture ${id}`)
  return found
}

const sagada = product('sagada-heirloom')
const soldOut = product('colombia-huila')

function renderWithToaster(ui: ReactNode) {
  return render(
    <MemoryRouter>
      {ui}
      <CartBadge />
      <Toaster />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  useCartStore.setState({ lines: [] })
})

describe('AddToCartButton', () => {
  it('shows toast and stays on page (AC-11)', async () => {
    renderWithToaster(<AddToCartButton product={sagada} />)

    await userEvent.click(screen.getByRole('button', { name: /add to cart.*sagada heirloom/i }))

    expect(await screen.findByText('Added Sagada Heirloom to cart')).toBeInTheDocument()
    expect(useCartStore.getState().lines).toEqual([{ productId: sagada.id, quantity: 1 }])
  })

  it('updates the header count when adding the same product twice (AC-10)', async () => {
    renderWithToaster(<AddToCartButton product={sagada} />)
    const button = screen.getByRole('button', { name: /add to cart/i })

    await userEvent.click(button)
    await userEvent.click(button)

    expect(screen.getByRole('link', { name: 'Cart, 2 items' })).toBeInTheDocument()
    expect(screen.getByTestId('cart-count')).toHaveTextContent('2')
  })

  it('is disabled and labelled for out-of-stock products (AC-02)', () => {
    renderWithToaster(<AddToCartButton product={soldOut} />)
    expect(screen.getByRole('button', { name: /out of stock/i })).toBeDisabled()
  })

  it('explains the 10-per-item limit instead of adding (AC-12)', async () => {
    useCartStore.setState({ lines: [{ productId: sagada.id, quantity: 10 }] })
    renderWithToaster(<AddToCartButton product={sagada} />)

    await userEvent.click(screen.getByRole('button', { name: /add to cart/i }))

    expect(await screen.findByText(LIMIT_MESSAGE)).toBeInTheDocument()
    expect(useCartStore.getState().lines[0].quantity).toBe(10)
  })
})

describe('CartBadge', () => {
  it('hides the count when the cart is empty (BR-14)', () => {
    renderWithToaster(null)
    expect(screen.getByRole('link', { name: 'Cart, empty' })).toHaveAttribute('href', '/cart')
    expect(screen.queryByTestId('cart-count')).not.toBeInTheDocument()
  })

  it('labels singular and plural counts', () => {
    expect(cartLabel(0)).toBe('Cart, empty')
    expect(cartLabel(1)).toBe('Cart, 1 item')
    expect(cartLabel(3)).toBe('Cart, 3 items')
  })
})
