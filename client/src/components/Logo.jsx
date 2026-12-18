import { Link } from 'react-router-dom';

export default function Logo({ variant = 'dark', to = '/dashboard', className = '' }) {
  const wordColor = variant === 'light' ? 'text-white' : 'text-slate-900';

  return (
    <Link
      to={to}
      className={`inline-flex items-center gap-2.5 rounded-xl ${className}`}
      aria-label="TaskFlow home"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-600/25">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M5 12.5l4.2 4.2L19 7"
            stroke="white"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className={`text-[18px] font-bold tracking-tight ${wordColor}`}>
        Task<span className={variant === 'light' ? 'text-indigo-200' : 'text-indigo-600'}>Flow</span>
      </span>
    </Link>
  );
}
