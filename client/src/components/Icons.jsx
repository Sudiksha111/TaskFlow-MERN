/**
 * Lightweight inline SVG icon set (Lucide-style strokes) so the app has no
 * external icon dependency. Every icon accepts a className for sizing.
 */
function svgProps(className = 'h-5 w-5', extra = {}) {
  return {
    xmlns: 'http://www.w3.org/2000/svg',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
    className,
    ...extra,
  };
}

export function DashboardIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </svg>
  );
}

export function TasksIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="M9 6h11" />
      <path d="M9 12h11" />
      <path d="M9 18h11" />
      <path d="m3 6 1.5 1.5L7 5" />
      <path d="m3 12 1.5 1.5L7 11" />
      <path d="m3 18 1.5 1.5L7 17" />
    </svg>
  );
}

export function UserIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <circle cx="12" cy="8" r="4" />
      <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
    </svg>
  );
}

export function LogOutIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  );
}

export function PlusIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

export function SearchIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

export function PencilIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

export function TrashIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="M3 6h18" />
      <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
      <path d="m19 6-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  );
}

export function EyeIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function CalendarIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4" />
      <path d="M8 2v4" />
      <path d="M3 10h18" />
    </svg>
  );
}

export function ClockIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function AlertTriangleIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

export function CheckCircleIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="M22 11.1V12a10 10 0 1 1-5.9-9.1" />
      <path d="M22 4 12 14.01l-3-3" />
    </svg>
  );
}

export function XCircleIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <circle cx="12" cy="12" r="10" />
      <path d="m15 9-6 6" />
      <path d="m9 9 6 6" />
    </svg>
  );
}

export function InfoIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}

export function XIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export function MenuIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
    </svg>
  );
}

export function ChevronLeftIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

export function ChevronRightIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export function ChevronDownIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function ArrowUpDownIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="m3 8 4-4 4 4" />
      <path d="M7 4v16" />
      <path d="m21 16-4 4-4-4" />
      <path d="M17 20V4" />
    </svg>
  );
}

export function CheckIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function LockIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

export function MailIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 6L2 7" />
    </svg>
  );
}

export function ArrowLeftIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </svg>
  );
}

export function ArrowRightIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

export function SparklesIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" />
      <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" />
    </svg>
  );
}

export function LayersIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="m12 2 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 17 9 5 9-5" />
    </svg>
  );
}

export function ActivityIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  );
}

export function RefreshIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
      <path d="M3 21v-5h5" />
    </svg>
  );
}

export function ShieldIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function TargetIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}

export function InboxIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1Z" />
    </svg>
  );
}

export function TrendingUpIcon({ className, ...rest }) {
  return (
    <svg {...svgProps(className, rest)}>
      <path d="m22 7-8.5 8.5-5-5L2 17" />
      <path d="M16 7h6v6" />
    </svg>
  );
}
