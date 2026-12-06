import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ProductImage } from './ProductImage'

describe('ProductImage', () => {
  it('renders the photo with its alt text', () => {
    render(<ProductImage src="/a.jpg" alt="Bag of beans" className="aspect-4/3" />)
    expect(screen.getByRole('img', { name: 'Bag of beans' })).toHaveAttribute('src', '/a.jpg')
  })

  it('falls back on error to a placeholder that keeps the alt text and size classes', () => {
    render(<ProductImage src="/broken.jpg" alt="Bag of beans" className="aspect-4/3" />)
    fireEvent.error(screen.getByRole('img', { name: 'Bag of beans' }))

    const placeholder = screen.getByRole('img', { name: 'Bag of beans' })
    expect(placeholder.tagName).toBe('DIV')
    expect(placeholder).toHaveClass('aspect-4/3')
  })

  it('retries when given a new src after a failure', () => {
    const { rerender } = render(<ProductImage src="/broken.jpg" alt="Beans" />)
    fireEvent.error(screen.getByRole('img', { name: 'Beans' }))
    rerender(<ProductImage src="/fixed.jpg" alt="Beans" />)
    expect(screen.getByRole('img', { name: 'Beans' })).toHaveAttribute('src', '/fixed.jpg')
  })
})
