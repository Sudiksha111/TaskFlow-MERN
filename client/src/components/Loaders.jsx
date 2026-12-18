import Spinner from './Spinner.jsx';

export function PageLoader({ label = 'Loading your workspace…' }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 text-slate-500">
      <Spinner className="h-8 w-8 text-indigo-600" label={label} />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200/70 ${className}`} aria-hidden="true" />;
}
