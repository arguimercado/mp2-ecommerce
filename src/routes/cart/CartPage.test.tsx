import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { LIMIT_MESSAGE } from '@/components/cart-feedback'
import { useCartStore } from '@/store/cart'
import { renderRoute } from '@/test/render-route'
import type { CartLine } from '@/types/cart'

// Sagada Heirloom ₱650 and Benguet Arabica ₱480 — the AC-14 example.
const SAGADA = 'sagada-heirloom'
const BENGUET = 'benguet-arabica'

function seed(lines: CartLine[]): void {
  useCartStore.setState({ lines })
}

function lineFor(name: string): HTMLElement {
  const item = within(screen.getByRole('list', { name: 'Cart items' }))
    .getByRole('link', { name })
    .closest('li')
  if (!item) throw new Error(`no cart line for ${name}`)
  return item
}

beforeEach(() => {
  seed([])
})

describe('CartPage', () => {
  it('shows ₱1,300.00, ₱480.00, ₱1,780.00 and 3 items (AC-14)', async () => {
    seed([
      { productId: SAGADA, quantity: 2 },
      { productId: BENGUET, quantity: 1 },
    ])
    renderRoute('/cart')

    expect(await screen.findByRole('heading', { level: 1, name: 'Your cart' })).toBeInTheDocument()
    expect(within(lineFor('Sagada Heirloom')).getByText('₱1,300.00')).toBeInTheDocument()
    expect(within(lineFor('Benguet Arabica')).getByText('₱480.00', { selector: '.font-semibold' })).toBeInTheDocument()
    expect(screen.getByTestId('cart-subtotal')).toHaveTextContent('₱1,780.00')
    expect(screen.getByTestId('cart-item-count')).toHaveTextContent('3')
  })

  it('updates totals when the quantity changes', async () => {
    seed([{ productId: SAGADA, quantity: 1 }])
    renderRoute('/cart')

    await userEvent.click(await screen.findByRole('button', { name: 'Increase quantity of Sagada Heirloom' }))

    expect(within(lineFor('Sagada Heirloom')).getByRole('status')).toHaveTextContent('2')
    expect(screen.getByTestId('cart-subtotal')).toHaveTextContent('₱1,300.00')
    expect(screen.getByRole('link', { name: 'Cart, 2 items' })).toBeInTheDocument()
  })

  it('limit message shown at 10 (AC-12)', async () => {
    seed([{ productId: SAGADA, quantity: 10 }])
    renderRoute('/cart')

    await userEvent.click(await screen.findByRole('button', { name: 'Increase quantity of Sagada Heirloom' }))

    expect(await screen.findByText(LIMIT_MESSAGE)).toBeInTheDocument()
    expect(within(lineFor('Sagada Heirloom')).getByRole('status')).toHaveTextContent('10')
  })

  it('decrease disabled at 1; Remove removes line (AC-13)', async () => {
    seed([
      { productId: SAGADA, quantity: 1 },
      { productId: BENGUET, quantity: 2 },
    ])
    renderRoute('/cart')

    expect(await screen.findByRole('button', { name: 'Decrease quantity of Sagada Heirloom' })).toBeDisabled()

    await userEvent.click(screen.getByRole('button', { name: 'Remove Sagada Heirloom' }))

    expect(within(screen.getByRole('list', { name: 'Cart items' })).queryByRole('link', { name: 'Sagada Heirloom' })).not.toBeInTheDocument()
    expect(screen.getByTestId('cart-subtotal')).toHaveTextContent('₱960.00')
  })

  it('empty cart shows empty state, no Place order (AC-17)', async () => {
    renderRoute('/cart')

    expect(await screen.findByRole('heading', { level: 1, name: 'Your cart is empty' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse products' })).toHaveAttribute('href', '/products')
    expect(screen.queryByRole('button', { name: 'Place order' })).not.toBeInTheDocument()
  })

  it('removing the last line shows the empty state', async () => {
    seed([{ productId: BENGUET, quantity: 1 }])
    renderRoute('/cart')
    await userEvent.click(await screen.findByRole('button', { name: 'Remove Benguet Arabica' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Your cart is empty' })).toBeInTheDocument()
  })

  it('checkout shows confirmation and empties cart (AC-18)', async () => {
    seed([
      { productId: SAGADA, quantity: 2 },
      { productId: BENGUET, quantity: 1 },
    ])
    renderRoute('/cart')

    await userEvent.click(await screen.findByRole('button', { name: 'Place order' }))

    const heading = screen.getByRole('heading', { level: 1, name: 'Order placed' })
    expect(heading).toHaveFocus()
    expect(screen.getByText(/^BL-[0-9A-Z]{6}$/)).toBeInTheDocument()
    expect(screen.getByText('Subtotal').nextElementSibling).toHaveTextContent('₱1,780.00')
    expect(screen.getByText('Items').nextElementSibling).toHaveTextContent('3')
    expect(useCartStore.getState().lines).toEqual([])
    expect(screen.getByRole('link', { name: 'Cart, empty' })).toBeInTheDocument()
    expect(screen.queryByTestId('cart-count')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Continue shopping' })).toHaveAttribute('href', '/products')
  })

  it('double checkout produces only one order', async () => {
    seed([{ productId: SAGADA, quantity: 1 }])
    renderRoute('/cart')
    const button = await screen.findByRole('button', { name: 'Place order' })

    // Two clicks in the same tick, before React re-renders.
    act(() => {
      button.click()
      button.click()
    })

    expect(screen.getAllByRole('heading', { name: 'Order placed' })).toHaveLength(1)
    expect(screen.getByText('Items').nextElementSibling).toHaveTextContent('1')
  })
})
