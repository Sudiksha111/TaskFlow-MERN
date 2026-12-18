const STATUS_STYLES = {
  Pending: { badge: 'bg-amber-50 text-amber-700 ring-amber-600/15', dot: 'bg-amber-500' },
  'In Progress': { badge: 'bg-blue-50 text-blue-700 ring-blue-600/15', dot: 'bg-blue-500' },
  Completed: { badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15', dot: 'bg-emerald-500' },
};

const PRIORITY_STYLES = {
  High: 'bg-rose-50 text-rose-700 ring-rose-600/15',
  Medium: 'bg-amber-50 text-amber-700 ring-amber-600/15',
  Low: 'bg-sky-50 text-sky-700 ring-sky-600/15',
};

const baseBadge =
  'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset';

export function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || {
    badge: 'bg-slate-100 text-slate-600 ring-slate-500/15',
    dot: 'bg-slate-400',
  };

  return (
    <span className={`${baseBadge} ${style.badge}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  return (
    <span className={`${baseBadge} ${PRIORITY_STYLES[priority] || 'bg-slate-100 text-slate-600 ring-slate-500/15'}`}>
      {priority}
    </span>
  );
}

export function CategoryBadge({ category }) {
  return (
    <span className="inline-flex items-center whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-500/10">
      {category}
    </span>
  );
}

export function OverdueBadge() {
  return (
    <span className={`${baseBadge} bg-rose-50 text-rose-700 ring-rose-600/15`}>Overdue</span>
  );
}
