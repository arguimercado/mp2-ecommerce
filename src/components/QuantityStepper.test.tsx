import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { QuantityStepper } from './QuantityStepper'

describe('QuantityStepper', () => {
  it('shows the quantity and calls the handlers', async () => {
    const onIncrement = vi.fn()
    const onDecrement = vi.fn()
    render(<QuantityStepper quantity={3} productName="Sagada" onIncrement={onIncrement} onDecrement={onDecrement} />)

    expect(screen.getByRole('status')).toHaveTextContent('3')
    await userEvent.click(screen.getByRole('button', { name: 'Increase quantity of Sagada' }))
    await userEvent.click(screen.getByRole('button', { name: 'Decrease quantity of Sagada' }))
    expect(onIncrement).toHaveBeenCalledOnce()
    expect(onDecrement).toHaveBeenCalledOnce()
  })

  it('disables decrease at 1 (AC-13) but keeps increase enabled at 10 (AC-12)', () => {
    const { rerender } = render(<QuantityStepper quantity={1} productName="Sagada" onIncrement={vi.fn()} onDecrement={vi.fn()} />)
    expect(screen.getByRole('button', { name: /decrease/i })).toBeDisabled()

    rerender(<QuantityStepper quantity={10} productName="Sagada" onIncrement={vi.fn()} onDecrement={vi.fn()} />)
    expect(screen.getByRole('button', { name: /decrease/i })).toBeEnabled()
    expect(screen.getByRole('button', { name: /increase/i })).toBeEnabled()
  })
})
