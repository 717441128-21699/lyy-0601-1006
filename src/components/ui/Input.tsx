import * as React from 'react'
import { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  type?: string
  value?: string | number
  onChange?: (value: string) => void
  placeholder?: string
  error?: string
  icon?: LucideIcon
  className?: string
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ type = 'text', value, onChange, placeholder, error, icon: Icon, className, disabled, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange?.(e.target.value)
    }

    return (
      <div className="w-full">
        <div className="relative">
          {Icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <Icon className="h-4 w-4 text-gray-400" />
            </div>
          )}
          <input
            ref={ref}
            type={type}
            value={value ?? ''}
            onChange={handleChange}
            placeholder={placeholder}
            disabled={disabled}
            className={cn(
              'w-full h-10 px-3 text-sm rounded-lg border bg-white',
              'placeholder:text-gray-400',
              'focus:outline-none focus:ring-2 focus:ring-primary-500/20',
              'transition-colors duration-200',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              Icon && 'pl-9',
              error
                ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                : 'border-gray-300 hover:border-gray-400 focus:border-primary-500',
              className
            )}
            {...props}
          />
        </div>
        {error && (
          <p className="mt-1.5 text-xs text-red-500">{error}</p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'

export { Input }
