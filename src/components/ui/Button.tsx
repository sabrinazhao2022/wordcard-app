import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  icon?: ReactNode
}

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-[#29271F] text-[#FAF7EF] border border-[#29271F] hover:bg-[#413E31] hover:border-[#413E31] active:bg-[#1D1B15] shadow-sm',
  secondary:
    'bg-[#FAF7EF] text-[#29271F] border border-[#DDD5C8] hover:border-[#A99C87] hover:bg-white active:bg-[#F3EFE6]',
  ghost:
    'bg-transparent text-[#29271F] border border-transparent hover:bg-[#29271F]/5 active:bg-[#29271F]/10',
  danger:
    'bg-transparent text-[#8B4A44] border border-[#DDD5C8] hover:bg-[#8B4A44]/8 hover:border-[#8B4A44]/40 active:bg-[#8B4A44]/14',
}

const sizeClasses: Record<Size, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-5 text-sm gap-2',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'md', loading = false, icon, children, className = '', disabled, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center rounded-md font-medium tracking-wide transition-all duration-150 ease-paper disabled:cursor-not-allowed disabled:opacity-45 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {loading ? <Loader2 size={15} className="animate-spin" /> : icon}
      {children}
    </button>
  )
})
