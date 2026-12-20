const VARIANTS = {
  primary: 'bg-brand text-on-brand hover:bg-brand-hover',
  secondary: 'border border-mustard bg-card text-ink hover:bg-soft',
  ghost: 'text-brand hover:bg-soft',
}

const SIZES = {
  md: 'min-h-11 px-[18px] text-[15px]',
  sm: 'min-h-9 px-3 text-sm',
}

// Button with an optional leading Lucide icon.
export default function Button({ variant = 'primary', size = 'md', icon: Icon, className = '', children, ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-colors disabled:cursor-wait disabled:opacity-60 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {Icon && <Icon className={size === 'sm' ? 'size-[18px]' : 'size-5'} strokeWidth={1.9} aria-hidden />}
      {children}
    </button>
  )
}
