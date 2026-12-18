import { Outlet } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import { CheckIcon, SparklesIcon } from '../components/Icons.jsx';

const HIGHLIGHTS = [
  'Plan tasks with clear priorities and categories',
  'Track progress on a live, data-driven dashboard',
  'Never miss a deadline with automatic overdue alerts',
];

/**
 * Split-screen shell for login and registration. The right-hand brand panel
 * is decorative and only shown on large screens.
 */
export default function AuthLayout() {
  return (
    <div className="flex min-h-screen bg-white">
      <div className="flex w-full flex-col lg:w-[46%] xl:w-[44%]">
        <header className="flex items-center justify-between px-6 py-6 sm:px-10">
          <Logo to="/login" />
          <span className="hidden text-xs font-medium uppercase tracking-wider text-slate-400 sm:block">
            Smart task management
          </span>
        </header>

        <main className="flex flex-1 items-center justify-center px-6 pb-10 pt-4 sm:px-10">
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </main>

        <footer className="px-6 py-6 text-center text-xs text-slate-400 sm:px-10 lg:text-left">
          © {new Date().getFullYear()} TaskFlow. Organize your work, one task at a time.
        </footer>
      </div>

      <aside className="relative hidden flex-1 overflow-hidden bg-slate-950 lg:block">
        <div
          className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-indigo-800 to-slate-950"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              'linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
          aria-hidden="true"
        />
        <div
          className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-indigo-400/30 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-violet-500/25 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex h-full flex-col justify-between p-12 text-white xl:p-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-100 ring-1 ring-inset ring-white/15">
              <SparklesIcon className="h-3.5 w-3.5" />
              Your day, organized
            </span>

            <h2 className="mt-8 max-w-lg text-4xl font-bold leading-[1.15] tracking-tight xl:text-[44px]">
              Turn plans into progress.
            </h2>
            <p className="mt-4 max-w-md text-base leading-7 text-indigo-100/80">
              TaskFlow brings your tasks, deadlines and priorities into one calm workspace — so
              you always know what to do next.
            </p>

            <ul className="mt-9 space-y-4">
              {HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-indigo-50">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15">
                    <CheckIcon className="h-3 w-3" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="max-w-md rounded-2xl bg-white/10 p-5 ring-1 ring-inset ring-white/15 backdrop-blur-sm">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-white">Weekly momentum</span>
              <span className="font-semibold text-indigo-100">On track</span>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <div className="mb-1.5 flex justify-between text-xs text-indigo-100/80">
                  <span>Planned</span>
                  <span>82%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
                  <div className="h-full w-[82%] rounded-full bg-gradient-to-r from-indigo-300 to-white" />
                </div>
              </div>
              <div>
                <div className="mb-1.5 flex justify-between text-xs text-indigo-100/80">
                  <span>Completed</span>
                  <span>64%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
                  <div className="h-full w-[64%] rounded-full bg-gradient-to-r from-violet-300 to-indigo-200" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
