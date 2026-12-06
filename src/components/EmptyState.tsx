import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description?: string
  /** Usually a Button linking somewhere useful. */
  action?: ReactNode
  /** Heading level for the title; pages without their own h1 should pass 1. */
  headingLevel?: 1 | 2
  className?: string
}

/** Friendly message for empty or "not found" situations, with an optional next step. */
export function EmptyState({ icon: Icon, title, description, action, headingLevel = 2, className }: EmptyStateProps) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2'

  return (
    <Card className={cn('mx-auto w-full max-w-md text-center', className)}>
      <CardContent className="flex flex-col items-center gap-3 py-6">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Icon aria-hidden="true" className="size-6" />
        </span>
        <CardTitle className="text-lg">
          <Heading>{title}</Heading>
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {action && <div className="mt-2">{action}</div>}
      </CardContent>
    </Card>
  )
}
