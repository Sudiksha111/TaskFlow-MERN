const TONES = {
  indigo: { icon: 'bg-indigo-50 text-indigo-600', value: 'text-slate-900' },
  amber: { icon: 'bg-amber-50 text-amber-600', value: 'text-slate-900' },
  blue: { icon: 'bg-blue-50 text-blue-600', value: 'text-slate-900' },
  emerald: { icon: 'bg-emerald-50 text-emerald-600', value: 'text-slate-900' },
  rose: { icon: 'bg-rose-50 text-rose-600', value: 'text-slate-900' },
};

export default function StatCard({ label, value, hint, icon: Icon, tone = 'indigo', footer }) {
  const styles = TONES[tone] || TONES.indigo;

  return (
    <div className="card p-5 transition-shadow duration-200 hover:shadow-card-hover">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-medium text-slate-500">{label}</p>
          <p className={`mt-2 text-[28px] font-bold leading-none tracking-tight ${styles.value}`}>
            {value}
          </p>
        </div>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${styles.icon}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-3 truncate text-xs text-slate-500">{footer || hint}</p>
    </div>
  );
}
