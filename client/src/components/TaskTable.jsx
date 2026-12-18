import { Link } from 'react-router-dom';
import { CategoryBadge, PriorityBadge, StatusBadge } from './Badge.jsx';
import {
  CalendarIcon,
  CheckIcon,
  EyeIcon,
  PencilIcon,
  RefreshIcon,
  TrashIcon,
} from './Icons.jsx';
import { dueDateLabel, formatDate, isOverdue, truncate } from '../utils/format.js';

const iconAction =
  'inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40';

function RowActions({ task, busy, onEdit, onDelete, onToggleComplete }) {
  const completed = task.status === 'Completed';

  return (
    <div className="flex items-center justify-end gap-0.5">
      <Link
        to={`/tasks/${task._id}`}
        className={`${iconAction} hover:bg-indigo-50 hover:text-indigo-600`}
        aria-label={`View ${task.title}`}
        title="View details"
      >
        <EyeIcon className="h-4 w-4" />
      </Link>
      <button
        type="button"
        onClick={() => onToggleComplete(task)}
        disabled={busy}
        className={`${iconAction} ${
          completed
            ? 'hover:bg-amber-50 hover:text-amber-600'
            : 'hover:bg-emerald-50 hover:text-emerald-600'
        }`}
        aria-label={completed ? `Reopen ${task.title}` : `Mark ${task.title} as completed`}
        title={completed ? 'Reopen task' : 'Mark as completed'}
      >
        {completed ? <RefreshIcon className="h-4 w-4" /> : <CheckIcon className="h-4 w-4" />}
      </button>
      <button
        type="button"
        onClick={() => onEdit(task)}
        className={`${iconAction} hover:bg-indigo-50 hover:text-indigo-600`}
        aria-label={`Edit ${task.title}`}
        title="Edit task"
      >
        <PencilIcon className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => onDelete(task)}
        className={`${iconAction} hover:bg-rose-50 hover:text-rose-600`}
        aria-label={`Delete ${task.title}`}
        title="Delete task"
      >
        <TrashIcon className="h-4 w-4" />
      </button>
    </div>
  );
}

function DueDateCell({ task }) {
  const overdue = isOverdue(task);

  return (
    <div>
      <span className={`inline-flex items-center gap-1.5 text-sm font-medium ${overdue ? 'text-rose-600' : 'text-slate-700'}`}>
        <CalendarIcon className="h-3.5 w-3.5" />
        {task.dueDate ? formatDate(task.dueDate) : 'No due date'}
      </span>
      <p className={`mt-0.5 text-xs ${overdue ? 'font-medium text-rose-500' : 'text-slate-500'}`}>
        {task.dueDate ? dueDateLabel(task) : 'Not scheduled'}
      </p>
    </div>
  );
}

/**
 * Responsive task list: a full table on desktop and stacked cards on mobile.
 */
export default function TaskTable({ tasks, busyId, onEdit, onDelete, onToggleComplete }) {
  return (
    <div>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[640px] text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th scope="col" className="px-5 py-3.5 sm:px-6">Task</th>
              <th scope="col" className="px-3 py-3.5">Priority</th>
              <th scope="col" className="px-3 py-3.5">Status</th>
              <th scope="col" className="px-3 py-3.5">Due date</th>
              <th scope="col" className="hidden px-3 py-3.5 xl:table-cell">Created</th>
              <th scope="col" className="px-5 py-3.5 text-right sm:px-6">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tasks.map((task) => (
              <tr key={task._id} className="transition-colors duration-150 hover:bg-slate-50/70">
                <td className="w-full max-w-0 px-5 py-4 align-top sm:px-6">
                  <Link
                    to={`/tasks/${task._id}`}
                    className="line-clamp-1 font-semibold text-slate-900 transition-colors hover:text-indigo-600"
                  >
                    {task.title}
                  </Link>
                  <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                    {task.description ? truncate(task.description, 80) : 'No description'}
                  </p>
                  <div className="mt-2">
                    <CategoryBadge category={task.category} />
                  </div>
                </td>
                <td className="whitespace-nowrap px-3 py-4 align-top">
                  <PriorityBadge priority={task.priority} />
                </td>
                <td className="whitespace-nowrap px-3 py-4 align-top">
                  <StatusBadge status={task.status} />
                </td>
                <td className="whitespace-nowrap px-3 py-4 align-top">
                  <DueDateCell task={task} />
                </td>
                <td className="hidden whitespace-nowrap px-3 py-4 align-top text-sm text-slate-600 xl:table-cell">
                  {formatDate(task.createdAt)}
                </td>
                <td className="whitespace-nowrap px-5 py-4 align-top sm:px-6">
                  <RowActions
                    task={task}
                    busy={busyId === task._id}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onToggleComplete={onToggleComplete}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="divide-y divide-slate-100 md:hidden">
        {tasks.map((task) => (
          <li key={task._id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <Link
                to={`/tasks/${task._id}`}
                className="min-w-0 flex-1 font-semibold leading-6 text-slate-900 hover:text-indigo-600"
              >
                {task.title}
              </Link>
              <StatusBadge status={task.status} />
            </div>

            {task.description && (
              <p className="mt-1 text-sm leading-6 text-slate-500">{truncate(task.description, 120)}</p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <PriorityBadge priority={task.priority} />
              <CategoryBadge category={task.category} />
            </div>

            <div className="mt-3 flex items-end justify-between gap-3">
              <DueDateCell task={task} />
              <RowActions
                task={task}
                busy={busyId === task._id}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggleComplete={onToggleComplete}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
