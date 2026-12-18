import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import ProgressRing from '../components/ProgressRing.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import { Skeleton } from '../components/Loaders.jsx';
import { buttonClasses } from '../utils/buttonStyles.js';
import {
  ActivityIcon,
  AlertTriangleIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  InboxIcon,
  LayersIcon,
  PlusIcon,
  RefreshIcon,
} from '../components/Icons.jsx';
import { StatusBadge, CategoryBadge, PriorityBadge } from '../components/Badge.jsx';
import { dashboardService } from '../services/dashboardService.js';
import { getApiError } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import { dueDateLabel, formatDate } from '../utils/format.js';

const STATUS_DOTS = {
  Pending: 'bg-amber-400',
  'In Progress': 'bg-blue-500',
  Completed: 'bg-emerald-500',
};

const PRIORITY_BARS = [
  { label: 'High', bar: 'bg-rose-500' },
  { label: 'Medium', bar: 'bg-amber-400' },
  { label: 'Low', bar: 'bg-sky-400' },
];

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="space-y-3">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-[122px] rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-[340px] rounded-2xl lg:col-span-2" />
        <Skeleton className="h-[340px] rounded-2xl" />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-[260px] rounded-2xl lg:col-span-2" />
        <Skeleton className="h-[260px] rounded-2xl" />
      </div>
    </div>
  );
}

function CardHeader({ title, actionTo, actionLabel }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      {actionTo && (
        <Link
          to={actionTo}
          className="text-sm font-semibold text-indigo-600 transition-colors hover:text-indigo-700"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const retry = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    dashboardService
      .getStats()
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err) => {
        if (active) setError(getApiError(err).message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  if (loading) return <DashboardSkeleton />;

  if (error) {
    return (
      <>
        <PageHeader title="Dashboard" subtitle="An overview of your tasks and deadlines." />
        <ErrorState
          title="We couldn't load your dashboard"
          message={error}
          onRetry={retry}
        />
      </>
    );
  }

  const { stats, recentTasks, upcomingDeadlines, priorityBreakdown } = data;
  const firstName = user?.name?.split(' ')[0] || 'there';
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <>
      <PageHeader
        title={`${greeting()}, ${firstName}`}
        subtitle="Here's a snapshot of your tasks and deadlines."
        actions={
          <>
            <span className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-600 shadow-sm md:inline-flex">
              <CalendarIcon className="h-4 w-4 text-slate-400" />
              {today}
            </span>
            <Link to="/tasks?new=1" className={buttonClasses()}>
              <PlusIcon className="h-4 w-4" />
              New task
            </Link>
          </>
        }
      />

      <div className="space-y-6">
        {/* Key metrics */}
        <section
          aria-label="Task statistics"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5"
        >
          <StatCard
            label="Total tasks"
            value={stats.total}
            icon={LayersIcon}
            tone="indigo"
            footer="Everything in your workspace"
          />
          <StatCard
            label="Pending"
            value={stats.pending}
            icon={ClockIcon}
            tone="amber"
            footer="Waiting to be started"
          />
          <StatCard
            label="In progress"
            value={stats.inProgress}
            icon={ActivityIcon}
            tone="blue"
            footer="Actively being worked on"
          />
          <StatCard
            label="Completed"
            value={stats.completed}
            icon={CheckCircleIcon}
            tone="emerald"
            footer={`${stats.completionRate}% completion rate`}
          />
          <StatCard
            label="Overdue"
            value={stats.overdue}
            icon={AlertTriangleIcon}
            tone="rose"
            footer={stats.overdue > 0 ? 'Past due and still open' : 'Nothing past due'}
          />
        </section>

        {/* Recent tasks + completion */}
        <section className="grid gap-6 lg:grid-cols-3">
          <div className="card flex flex-col lg:col-span-2">
            <CardHeader title="Recent tasks" actionTo="/tasks" actionLabel="View all" />

            {recentTasks.length === 0 ? (
              <EmptyState
                icon={InboxIcon}
                title="No tasks yet"
                description="Create your first task and it will show up here right away."
                action={
                  <Link to="/tasks?new=1" className={buttonClasses()}>
                    <PlusIcon className="h-4 w-4" />
                    Create your first task
                  </Link>
                }
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {recentTasks.map((task) => (
                  <li key={task._id}>
                    <Link
                      to={`/tasks/${task._id}`}
                      className="flex items-center gap-3 px-5 py-4 transition-colors duration-150 hover:bg-slate-50/70 sm:gap-4 sm:px-6"
                    >
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          STATUS_DOTS[task.status] || 'bg-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900">{task.title}</p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <CategoryBadge category={task.category} />
                          <span className="text-xs text-slate-500">
                            Created {formatDate(task.createdAt)}
                          </span>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <StatusBadge status={task.status} />
                        <span className="text-xs text-slate-500">
                          {task.dueDate ? `Due ${formatDate(task.dueDate)}` : 'No due date'}
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card flex flex-col">
            <CardHeader title="Completion overview" />
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-7">
              <ProgressRing value={stats.completionRate} />
              <p className="mt-5 text-center text-sm text-slate-500">
                <span className="font-semibold text-slate-800">{stats.completed}</span> of{' '}
                <span className="font-semibold text-slate-800">{stats.total}</span> tasks completed
              </p>

              <dl className="mt-6 grid w-full grid-cols-3 gap-2 border-t border-slate-100 pt-5 text-center">
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                    Pending
                  </dt>
                  <dd className="mt-1 text-lg font-bold text-slate-900">{stats.pending}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                    In progress
                  </dt>
                  <dd className="mt-1 text-lg font-bold text-slate-900">{stats.inProgress}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                    Completed
                  </dt>
                  <dd className="mt-1 text-lg font-bold text-slate-900">{stats.completed}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* Upcoming deadlines + priority breakdown */}
        <section className="grid gap-6 lg:grid-cols-3">
          <div className="card lg:col-span-2">
            <CardHeader title="Upcoming deadlines" actionTo="/tasks" actionLabel="Manage tasks" />

            {upcomingDeadlines.length === 0 ? (
              <EmptyState
                icon={RefreshIcon}
                title="No upcoming deadlines"
                description="Open tasks with a future due date will appear here, ordered by what's due next."
                className="py-10"
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {upcomingDeadlines.map((task) => {
                  const due = new Date(task.dueDate);
                  const month = due.toLocaleDateString('en-US', { month: 'short' });
                  const day = due.getDate();
                  const label = dueDateLabel(task);
                  const soon = label === 'Due today' || label === 'Due tomorrow';

                  return (
                    <li key={task._id}>
                      <Link
                        to={`/tasks/${task._id}`}
                        className="flex items-center gap-4 px-5 py-3.5 transition-colors duration-150 hover:bg-slate-50/70 sm:px-6"
                      >
                        <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                          <span className="text-[10px] font-semibold uppercase tracking-wide">
                            {month}
                          </span>
                          <span className="text-base font-bold leading-none">{day}</span>
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {task.title}
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2">
                            <PriorityBadge priority={task.priority} />
                            <CategoryBadge category={task.category} />
                          </div>
                        </div>

                        <span
                          className={`shrink-0 text-xs font-semibold ${
                            soon ? 'text-amber-600' : 'text-slate-500'
                          }`}
                        >
                          {label}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="card">
            <CardHeader title="Priority breakdown" />
            <div className="space-y-5 px-5 py-6 sm:px-6">
              {stats.total === 0 && (
                <p className="text-sm text-slate-500">
                  Add tasks to see how your work is distributed across priorities.
                </p>
              )}

              {PRIORITY_BARS.map(({ label, bar }) => {
                const count = priorityBreakdown[label] || 0;
                const percent = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;

                return (
                  <div key={label}>
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-700">{label} priority</span>
                      <span className="text-slate-500">
                        <span className="font-semibold text-slate-800">{count}</span> · {percent}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${bar} transition-[width] duration-500 ease-out`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
