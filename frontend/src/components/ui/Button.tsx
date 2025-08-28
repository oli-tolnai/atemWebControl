import React from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'program' | 'preview' | 'transition' | 'danger' | 'inactive'
  size?: 'default' | 'sm' | 'lg' | 'icon'
  children: React.ReactNode
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'default', size = 'default', children, ...props }, ref) => {
    const baseClasses = 'inline-flex items-center justify-center rounded-md text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-95'
    
    const variantClasses = {
      default: 'bg-gray-100 text-gray-900 border border-gray-300 hover:bg-gray-200',
      program: 'bg-red-600 text-white border border-red-600 hover:bg-red-700',
      preview: 'bg-green-600 text-white border border-green-600 hover:bg-green-700',
      transition: 'bg-yellow-500 text-black border border-yellow-500 hover:bg-yellow-600',
      danger: 'bg-red-600 text-white border border-red-600 hover:bg-red-700',
      inactive: 'bg-gray-200 text-gray-700 border border-gray-300 hover:bg-gray-300'
    }
    
    const sizeClasses = {
      default: 'h-10 px-4 py-2',
      sm: 'h-9 px-3',
      lg: 'h-11 px-8',
      icon: 'h-10 w-10'
    }
    
    const classes = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`
    
    return (
      <button className={classes} ref={ref} {...props}>
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'

export { Button }
