import { initials } from '../utils/format.js';

const SIZES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-20 w-20 text-2xl',
};

export default function Avatar({ name = '', size = 'md', className = '' }) {
  return (
    <span
      className={`inline-flex shrink-0 select-none items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 font-semibold text-white shadow-sm shadow-indigo-600/20 ${SIZES[size] || SIZES.md} ${className}`}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
