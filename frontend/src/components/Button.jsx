const VARIANTS = {
  primary: 'bg-orams-navy hover:bg-orams-navy-700 text-white',
  danger: 'bg-orams-red hover:bg-orams-red-700 text-white',
  ghost: 'border border-slate-300 text-slate-700 hover:bg-slate-50',
}

const SIZES = {
  sm: 'py-1.5 px-3 text-xs',
  md: 'py-2 px-4 text-sm',
  lg: 'py-2.5 px-5 text-sm',
}

export default function Button({ variant = 'primary', size = 'md', className = '', children, ...props }) {
  return (
    <button
      className={`rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
