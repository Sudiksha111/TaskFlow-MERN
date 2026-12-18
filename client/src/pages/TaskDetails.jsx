import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../components/Button.jsx';
import TaskFormModal from '../components/TaskFormModal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import ErrorState from '../components/ErrorState.jsx';
import { Skeleton } from '../components/Loaders.jsx';
import {
  CategoryBadge,
  OverdueBadge,
  PriorityBadge,
  StatusBadge,
} from '../components/Badge.jsx';
import {
  ArrowLeftIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  PencilIcon,
  RefreshIcon,
  TrashIcon,
} from '../components/Icons.jsx';
import { useToast } from '../hooks/useToast.js';
import { taskService } from '../services/taskService.js';
import { getApiError } from '../services/api.js';
import { TASK_STATUSES } from '../utils/constants.js';
import {
  dueDateLabel,
  formatDate,
  formatDateTime,
  isOverdue,
} from '../utils/format.js';

const STATUS_OPTION_STYLES = {
  Pending: { dot: 'bg-amber-400', active: 'border-amber-200 bg-amber-50 text-amber-800' },
  'In Progress': { dot: 'bg-blue-500', active: 'border-blue-200 bg-blue-50 text-blue-800' },
  Completed: { dot: 'bg-emerald-500', active: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
};

function DetailsSkeleton() {
  return (
    <div className="mx-auto max-w-5xl" aria-busy="true" aria-label="Loading task">
      <Skeleton className="mb-5 h-4 w-36" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card space-y-4 p-6 sm:p-7">
            <div className="flex gap-2">
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-5/6" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
        <div className="space-y-6">
          <Skeleton className="h-52 rounded-2xl" />
          <Skeleton className="h-56 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

function DetailRow({ icon: Icon, label, value, children }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
      <div className="min-w-0">
        <dt className="text-xs text-slate-500">{label}</dt>
        <dd className="mt-0.5 text-sm font-medium text-slate-800">{value}</dd>
        {children}
      </div>
    </div>
  );
}

export default function TaskDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);

  const retry = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadTask() {
      setLoading(true);
      setLoadError(null);

      try {
        const result = await taskService.getById(id, { signal: controller.signal });
        if (active) setTask(result);
      } catch (err) {
        if (!active || err.code === 'ERR_CANCELED') return;
        setTask(null);
        setLoadError(getApiError(err));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTask();

    return () => {
      active = false;
      controller.abort();
    };
  }, [id, reloadKey]);

  const handleStatusChange = async (nextStatus) => {
    if (!task || nextStatus === task.status) return;

    setStatusUpdating(true);
    try {
      const updated = await taskService.updateStatus(task._id, nextStatus);
      setTask(updated);
      toast.success(`Task moved to ${nextStatus}`);
    } catch (err) {
      toast.error(getApiError(err).message);
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleSaved = (updatedTask) => {
    setTask(updatedTask);
    setEditOpen(false);
    toast.success('Task updated successfully');
  };

  const handleDelete = async () => {
    if (!task) return;

    setDeleting(true);
    try {
      await taskService.remove(task._id);
      toast.success('Task deleted successfully');
      navigate('/tasks');
    } catch (err) {
      toast.error(getApiError(err).message);
      setDeleting(false);
    }
  };

  if (loading) return <DetailsSkeleton />;

  if (loadError) {
    const isNotFound = loadError.status === 404;

    return (
      <div className="mx-auto max-w-3xl">
        <Link
          to="/tasks"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-indigo-600"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to My Tasks
        </Link>

        <ErrorState
          title={isNotFound ? 'Task not found' : 'We couldn’t load this task'}
          message={
            isNotFound
              ? 'This task may have been deleted, or it doesn’t belong to your account.'
              : loadError.message
          }
          onRetry={isNotFound ? undefined : retry}
        >
          <Link
            to="/tasks"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-colors hover:bg-indigo-700"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to My Tasks
          </Link>
        </ErrorState>
      </div>
    );
  }

  if (!task) return null;

  const overdue = isOverdue(task);
  const completed = task.status === 'Completed';

  return (
    <div className="mx-auto max-w-5xl">
      <Link
        to="/tasks"
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-indigo-600"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Back to My Tasks
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <section className="card p-6 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
              <CategoryBadge category={task.category} />
              {overdue && <OverdueBadge />}
            </div>

            <h1 className="mt-4 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
              {task.title}
            </h1>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Description
              </h2>
              <p
                className={`mt-2 whitespace-pre-line break-words text-sm leading-7 ${
                  task.description ? 'text-slate-600' : 'italic text-slate-400'
                }`}
              >
                {task.description || 'No description was added for this task.'}
              </p>
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          {/* Status workflow */}
          <section className="card p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-slate-900">Update status</h2>
            <p className="mt-1 text-xs text-slate-500">Move this task through your workflow.</p>

            <div className="mt-4 space-y-2" role="group" aria-label="Task status">
              {TASK_STATUSES.map((status) => {
                const active = task.status === status;
                const styles = STATUS_OPTION_STYLES[status];

                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => handleStatusChange(status)}
                    disabled={active || statusUpdating}
                    aria-pressed={active}
                    className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 disabled:cursor-default ${
                      active
                        ? styles.active
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className={`h-2 w-2 rounded-full ${styles.dot}`} aria-hidden="true" />
                      {status}
                    </span>
                    {active && <CheckIcon className="h-4 w-4" />}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Metadata */}
          <section className="card p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-slate-900">Task details</h2>
            <dl className="mt-4 space-y-4">
              <DetailRow
                icon={CalendarIcon}
                label="Due date"
                value={task.dueDate ? formatDate(task.dueDate) : 'No due date'}
              >
                {task.dueDate && (
                  <p
                    className={`mt-0.5 text-xs font-medium ${
                      overdue ? 'text-rose-600' : 'text-slate-500'
                    }`}
                  >
                    {dueDateLabel(task)}
                  </p>
                )}
              </DetailRow>
              <DetailRow
                icon={ClockIcon}
                label="Created"
                value={formatDateTime(task.createdAt)}
              />
              <DetailRow
                icon={RefreshIcon}
                label="Last updated"
                value={formatDateTime(task.updatedAt)}
              />
            </dl>
          </section>

          {/* Actions */}
          <section className="card space-y-3 p-5 sm:p-6">
            <Button
              variant="secondary"
              icon={PencilIcon}
              className="w-full"
              onClick={() => setEditOpen(true)}
            >
              Edit task
            </Button>

            <div className="grid grid-cols-2 gap-3">
              <Button
                variant={completed ? 'secondary' : 'primary'}
                icon={completed ? RefreshIcon : CheckIcon}
                loading={statusUpdating}
                onClick={() => handleStatusChange(completed ? 'Pending' : 'Completed')}
              >
                {completed ? 'Reopen' : 'Complete'}
              </Button>
              <Button variant="danger-soft" icon={TrashIcon} onClick={() => setDeleteOpen(true)}>
                Delete
              </Button>
            </div>
          </section>
        </aside>
      </div>

      <TaskFormModal
        open={editOpen}
        task={task}
        onClose={() => setEditOpen(false)}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={deleteOpen}
        title="Delete this task?"
        message={`"${task.title}" will be permanently removed. This action cannot be undone.`}
        confirmLabel="Delete task"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => {
          if (!deleting) setDeleteOpen(false);
        }}
      />
    </div>
  );
}
