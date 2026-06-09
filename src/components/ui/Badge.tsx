import * as React from 'react'
import { cn } from '@/lib/utils'

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info'

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: BadgeVariant
  children: React.ReactNode
  className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-gray-100/80 text-gray-700 border-gray-200/60',
  success: 'bg-emerald-100/80 text-emerald-700 border-emerald-200/60',
  warning: 'bg-amber-100/80 text-amber-700 border-amber-200/60',
  danger: 'bg-red-100/80 text-red-700 border-red-200/60',
  info: 'bg-sky-100/80 text-sky-700 border-sky-200/60',
}

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ variant = 'default', children, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-md border backdrop-blur-sm',
          variantClasses[variant],
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)

Badge.displayName = 'Badge'

export { Badge }
