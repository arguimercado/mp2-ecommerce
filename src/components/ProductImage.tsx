import { useState } from 'react'
import { Coffee } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface ProductImageProps {
  src: string
  alt: string
  /** Sizing / aspect classes, applied to the image and to the placeholder alike. */
  className?: string
  loading?: 'lazy' | 'eager'
}

/**
 * Product photo that swaps to a neutral placeholder of the same size if the image
 * fails to load, keeping the alt text available (edge case: image fails to load).
 */
export function ProductImage({ src, alt, className, loading = 'lazy' }: ProductImageProps) {
  // Track which src failed, so a new src gets a fresh attempt without an effect.
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  if (failedSrc === src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn('flex items-center justify-center bg-muted text-muted-foreground', className)}
      >
        <Coffee aria-hidden="true" className="size-1/4 max-h-16 max-w-16 opacity-60" />
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      onError={() => setFailedSrc(src)}
      className={cn('bg-muted object-cover', className)}
    />
  )
}
