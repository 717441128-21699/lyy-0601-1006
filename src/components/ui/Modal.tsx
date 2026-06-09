import * as React from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface ModalProps extends React.HTMLAttributes<HTMLDivElement> {
  open: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  footer?: React.ReactNode
  className?: string
}

const Modal = React.forwardRef<HTMLDivElement, ModalProps>(
  ({ open, onClose, title, children, footer, className, ...props }, ref) => {
    const handleOverlayClick = (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) {
        onClose()
      }
    }

    if (!open) return null

    return (
      <div
        ref={ref}
        className="fixed inset-0 z-50 flex items-center justify-center"
        onClick={handleOverlayClick}
        {...props}
      >
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" />
        <div
          className={cn(
            'relative z-10 w-full max-w-lg bg-white rounded-xl shadow-2xl',
            'animate-slide-in',
            className
          )}
          style={{
            animation: 'slideInModal 0.3s ease-out',
          }}
        >
          <style>{`
            @keyframes slideInModal {
              0% {
                opacity: 0;
                transform: translateY(-20px) scale(0.95);
              }
              100% {
                opacity: 1;
                transform: translateY(0) scale(1);
              }
            }
          `}</style>
          {title && (
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          )}
          <div className={cn('p-6', !title && 'pt-6')}>{children}</div>
          {footer && (
            <div className="flex items-center justify-end gap-3 p-6 pt-0 border-t border-gray-100">
              {footer}
            </div>
          )}
        </div>
      </div>
    )
  }
)

Modal.displayName = 'Modal'

export { Modal }
