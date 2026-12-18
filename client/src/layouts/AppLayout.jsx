import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import Avatar from '../components/Avatar.jsx';
import { buttonClasses } from '../utils/buttonStyles.js';
import {
  DashboardIcon,
  LogOutIcon,
  MenuIcon,
  PlusIcon,
  TasksIcon,
  UserIcon,
  XIcon,
} from '../components/Icons.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { ROUTE_TITLES } from '../utils/constants.js';

const WORKSPACE_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: DashboardIcon, end: true },
  { to: '/tasks', label: 'My Tasks', icon: TasksIcon, end: false },
];

const ACCOUNT_NAV = [{ to: '/profile', label: 'Profile & Settings', icon: UserIcon, end: true }];

function navLinkClass({ isActive }) {
  return `nav-link ${isActive ? 'nav-link-active' : ''}`;
}

function SidebarContent({ onNavigate, onLogout }) {
  const { user } = useAuth();

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 pb-4 pt-6">
        <Logo />
        <button
          type="button"
          onClick={onNavigate}
          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 lg:hidden"
          aria-label="Close navigation menu"
        >
          <XIcon className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 pb-2">
        <Link
          to="/tasks?new=1"
          onClick={onNavigate}
          className={buttonClasses({ className: 'w-full' })}
        >
          <PlusIcon className="h-4 w-4" />
          New task
        </Link>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4" aria-label="Main navigation">
        <div>
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>
          <div className="space-y-1">
            {WORKSPACE_NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={navLinkClass} onClick={onNavigate}>
                <Icon className="h-[18px] w-[18px]" />
                {label}
              </NavLink>
            ))}
          </div>
        </div>

        <div>
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Account
          </p>
          <div className="space-y-1">
            {ACCOUNT_NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={navLinkClass} onClick={onNavigate}>
                <Icon className="h-[18px] w-[18px]" />
                {label}
              </NavLink>
            ))}
          </div>
        </div>
      </nav>

      <div className="border-t border-slate-200 p-4">
        <div className="flex items-center gap-3">
          <Link
            to="/profile"
            onClick={onNavigate}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-1.5 transition-colors hover:bg-slate-50"
          >
            <Avatar name={user?.name} size="sm" />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-slate-800">
                {user?.name}
              </span>
              <span className="block truncate text-xs text-slate-500">{user?.email}</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className="shrink-0 rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
            aria-label="Log out"
            title="Log out"
          >
            <LogOutIcon className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Authenticated application shell: fixed sidebar on desktop, slide-over
 * drawer on mobile, sticky top bar and a centred content area.
 */
export default function AppLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const pageTitle =
    ROUTE_TITLES.find((route) => route.pattern.test(location.pathname))?.title || 'TaskFlow';

  useEffect(() => {
    document.title = `${pageTitle} · TaskFlow`;
  }, [pageTitle]);

  // Close the mobile drawer whenever navigation happens.
  useEffect(() => {
    setDrawerOpen(false);
  }, [location.key]);

  useEffect(() => {
    if (!drawerOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [drawerOpen]);

  const handleLogout = () => {
    logout();
    toast.success('You have been logged out');
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        <SidebarContent onNavigate={() => setDrawerOpen(false)} onLogout={handleLogout} />
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="absolute inset-0 animate-fade-in bg-slate-900/50 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] animate-fade-in flex-col bg-white shadow-xl">
            <SidebarContent
              onNavigate={() => setDrawerOpen(false)}
              onLogout={handleLogout}
            />
          </div>
        </div>
      )}

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/85 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="-ml-1 rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 lg:hidden"
              aria-label="Open navigation menu"
            >
              <MenuIcon className="h-5 w-5" />
            </button>
            <span className="hidden text-[15px] font-semibold text-slate-800 sm:block">
              {pageTitle}
            </span>
            <span className="sm:hidden">
              <Logo to="/dashboard" />
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <Link
              to="/tasks?new=1"
              className={buttonClasses({ className: 'px-2.5 py-2 sm:px-3' })}
              title="Create a new task"
            >
              <PlusIcon className="h-4 w-4" />
              <span className="hidden md:inline">New task</span>
              <span className="sr-only md:hidden">New task</span>
            </Link>
            <Link
              to="/profile"
              className="flex items-center gap-2.5 rounded-xl p-1 pr-1 transition-colors hover:bg-slate-100 xl:pr-2.5"
              aria-label="Open profile"
            >
              <Avatar name={user?.name} size="sm" />
              <span className="hidden max-w-[140px] truncate text-sm font-medium text-slate-700 xl:block">
                {user?.name}
              </span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
