import * as React from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface SelectOption {
  value: string | number
  label: string
  disabled?: boolean
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
  options: SelectOption[]
  value?: string | number
  onChange?: (value: string) => void
  placeholder?: string
  className?: string
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ options, value, onChange, placeholder = '请选择', className, disabled, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      onChange?.(e.target.value)
    }

    return (
      <div className="relative w-full">
        <select
          ref={ref}
          value={value ?? ''}
          onChange={handleChange}
          disabled={disabled}
          className={cn(
            'w-full h-10 px-3 pr-10 text-sm rounded-lg border border-gray-300 bg-white',
            'appearance-none cursor-pointer',
            'focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500',
            'hover:border-gray-400 transition-colors duration-200',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            !value && 'text-gray-400',
            className
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled hidden>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              className="text-gray-900"
            >
              {option.label}
            </option>
          ))}
        </select>
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
          <ChevronDown className={cn('h-4 w-4 text-gray-400 transition-transform duration-200')} />
        </div>
      </div>
    )
  }
)

Select.displayName = 'Select'

export { Select }
