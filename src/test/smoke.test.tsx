import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from '@/components/ui/button'

describe('test harness smoke test', () => {
  it('renders a shadcn component and handles user events', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Add to cart</Button>)

    const button = screen.getByRole('button', { name: 'Add to cart' })
    expect(button).toBeInTheDocument()

    await userEvent.click(button)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('provides a working localStorage', () => {
    localStorage.setItem('probe', '1')
    expect(localStorage.getItem('probe')).toBe('1')
  })
})
