import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center rounded-lg border border-dashed border-paper-line bg-[#FAF7EF]/50 px-6 py-12 text-center">
      {icon && <div className="mb-4 text-paper-muted/60">{icon}</div>}
      <h3 className="font-serif text-lg font-semibold text-paper-ink">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-paper-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
