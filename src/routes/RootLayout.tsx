import { Link, Outlet } from 'react-router-dom'
import { Coffee } from 'lucide-react'
import { CartBadge } from '@/components/CartBadge'
import { Toaster } from '@/components/ui/sonner'

export default function RootLayout() {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-background px-3 py-2 text-sm font-medium focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:ring-3 focus:ring-ring/50"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            to="/products"
            className="flex min-h-11 items-center gap-2 rounded-md text-lg font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:min-h-9"
          >
            <Coffee aria-hidden="true" className="size-5" />
            Brew &amp; Leaf
          </Link>
          <nav aria-label="Main">
            <CartBadge />
          </nav>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>

      <Toaster position="bottom-center" />
    </div>
  )
}
