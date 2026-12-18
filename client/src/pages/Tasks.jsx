import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import Button from '../components/Button.jsx';
import TaskFilters from '../components/TaskFilters.jsx';
import TaskTable from '../components/TaskTable.jsx';
import Pagination from '../components/Pagination.jsx';
import TaskFormModal from '../components/TaskFormModal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import { Skeleton } from '../components/Loaders.jsx';
import { PlusIcon, SearchIcon, TasksIcon, XIcon } from '../components/Icons.jsx';
import { useTasks } from '../hooks/useTasks.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { useToast } from '../hooks/useToast.js';
import { taskService } from '../services/taskService.js';
import { getApiError } from '../services/api.js';
import { TASKS_PER_PAGE } from '../utils/constants.js';

const DEFAULT_FILTERS = {
  status: '',
  priority: '',
  category: '',
  sort: 'createdAt',
  order: 'desc',
};

function TaskListSkeleton() {
  return (
    <div className="divide-y divide-slate-100" aria-busy="true" aria-label="Loading tasks">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 px-5 py-5 sm:px-6">
          <div className="min-w-0 flex-1 space-y-2.5">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
          <Skeleton className="hidden h-6 w-20 rounded-full sm:block" />
          <Skeleton className="hidden h-6 w-24 rounded-full md:block" />
          <Skeleton className="h-8 w-8 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

export default function Tasks() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  // Search input is debounced so typing does not fire a request per keystroke.
  const [searchInput, setSearchInput] = useState('');
  const search = useDebounce(searchInput, 350);

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const query = useMemo(() => {
    const params = { page, limit: TASKS_PER_PAGE, sort: filters.sort, order: filters.order };
    if (search.trim()) params.search = search.trim();
    if (filters.status) params.status = filters.status;
    if (filters.priority) params.priority = filters.priority;
    if (filters.category) params.category = filters.category;
    return params;
  }, [page, search, filters]);

  const { tasks, pagination, loading, error, refresh } = useTasks(query);

  const openCreateModal = () => {
    setEditingTask(null);
    setFormOpen(true);
  };

  // Support the global "New task" shortcut (/tasks?new=1) from the sidebar/topbar.
  useEffect(() => {
    if (searchParams.get('new') !== '1') return;

    setEditingTask(null);
    setFormOpen(true);

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('new');
    setSearchParams(nextParams, { replace: true });
  }, [searchParams, setSearchParams]);

  const updateFilter = (field) => (value) => {
    setFilters((current) => ({ ...current, [field]: value }));
    setPage(1);
  };

  const handleSearchChange = (value) => {
    setSearchInput(value);
    setPage(1);
  };

  const toggleOrder = () => {
    setFilters((current) => ({ ...current, order: current.order === 'asc' ? 'desc' : 'asc' }));
    setPage(1);
  };

  const hasActiveFilters =
    Boolean(searchInput.trim() || filters.status || filters.priority || filters.category) ||
    filters.sort !== DEFAULT_FILTERS.sort ||
    filters.order !== DEFAULT_FILTERS.order;

  const hasNarrowingFilters = Boolean(
    searchInput.trim() || filters.status || filters.priority || filters.category
  );

  const clearFilters = () => {
    setSearchInput('');
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setFormOpen(true);
  };

  const closeFormModal = () => {
    setFormOpen(false);
    setEditingTask(null);
  };

  const handleSaved = (savedTask, isEdit) => {
    closeFormModal();

    if (isEdit) {
      toast.success('Task updated successfully');
      refresh();
      return;
    }

    toast.success('Task created successfully');
    if (page !== 1) setPage(1);
    else refresh();
  };

  const handleToggleComplete = async (task) => {
    const nextStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    setBusyId(task._id);

    try {
      await taskService.updateStatus(task._id, nextStatus);
      toast.success(
        nextStatus === 'Completed' ? 'Task marked as completed' : 'Task reopened as pending'
      );
      refresh();
    } catch (err) {
      toast.error(getApiError(err).message);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    try {
      await taskService.remove(deleteTarget._id);
      toast.success('Task deleted successfully');
      setDeleteTarget(null);

      // Step back a page if the last task on the current page was removed.
      if (tasks.length === 1 && page > 1) setPage(page - 1);
      else refresh();
    } catch (err) {
      toast.error(getApiError(err).message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="My Tasks"
        subtitle="Create, organize and track everything you're working on."
        actions={
          <Button icon={PlusIcon} onClick={openCreateModal}>
            New task
          </Button>
        }
      />

      <TaskFilters
        search={searchInput}
        onSearchChange={handleSearchChange}
        status={filters.status}
        onStatusChange={updateFilter('status')}
        priority={filters.priority}
        onPriorityChange={updateFilter('priority')}
        category={filters.category}
        onCategoryChange={updateFilter('category')}
        sort={filters.sort}
        onSortChange={updateFilter('sort')}
        order={filters.order}
        onOrderToggle={toggleOrder}
        onClear={clearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      <div className="card mt-5 overflow-hidden">
        {loading ? (
          <TaskListSkeleton />
        ) : error ? (
          <div className="p-5">
            <ErrorState title="We couldn't load your tasks" message={error} onRetry={refresh} />
          </div>
        ) : tasks.length === 0 ? (
          hasNarrowingFilters ? (
            <EmptyState
              icon={SearchIcon}
              title="No tasks match your filters"
              description="Try a different search term or clear the filters to see all of your tasks."
              action={
                <Button variant="secondary" icon={XIcon} onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={TasksIcon}
              title="Your task list is empty"
              description="Create your first task to start planning your day and tracking your progress."
              action={
                <Button icon={PlusIcon} onClick={openCreateModal}>
                  Create your first task
                </Button>
              }
            />
          )
        ) : (
          <>
            <TaskTable
              tasks={tasks}
              busyId={busyId}
              onEdit={openEditModal}
              onDelete={setDeleteTarget}
              onToggleComplete={handleToggleComplete}
            />
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              limit={pagination.limit}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      <TaskFormModal
        open={formOpen}
        task={editingTask}
        onClose={closeFormModal}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this task?"
        message={`"${deleteTarget?.title || ''}" will be permanently removed. This action cannot be undone.`}
        confirmLabel="Delete task"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      />
    </>
  );
}
