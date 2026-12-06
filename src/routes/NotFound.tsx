import { Link } from 'react-router-dom'
import { MapPinOff } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { Button } from '@/components/ui/button'
import { TAP_TARGET } from '@/lib/tap-target'

/** Catch-all for unknown addresses (edge case: unknown page). */
export default function NotFound() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <EmptyState
        icon={MapPinOff}
        headingLevel={1}
        title="Page not found"
        description="The page you're looking for doesn't exist or has moved."
        action={
          <Button asChild className={TAP_TARGET}>
            <Link to="/products">Browse products</Link>
          </Button>
        }
      />
    </section>
  )
}
