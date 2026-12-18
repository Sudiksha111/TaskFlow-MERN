export const buttonBase =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-60';

export const buttonVariants = {
  primary:
    'bg-indigo-600 text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-700 active:bg-indigo-800',
  secondary:
    'border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
  danger: 'bg-rose-600 text-white shadow-sm shadow-rose-600/20 hover:bg-rose-700',
  'danger-soft': 'bg-rose-50 text-rose-700 hover:bg-rose-100',
};

export const buttonSizes = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-sm',
  icon: 'h-9 w-9 p-0',
};

/** Shared class builder so links can look like buttons without duplicating styles. */
export function buttonClasses({ variant = 'primary', size = 'md', className = '' } = {}) {
  return `${buttonBase} ${buttonVariants[variant] || buttonVariants.primary} ${
    buttonSizes[size] || buttonSizes.md
  } ${className}`;
}
