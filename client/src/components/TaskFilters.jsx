import Select from './Select.jsx';
import Button from './Button.jsx';
import { ArrowUpDownIcon, SearchIcon, XIcon } from './Icons.jsx';
import { SORT_OPTIONS, TASK_PRIORITIES, TASK_STATUSES, TASK_CATEGORIES } from '../utils/constants.js';

export default function TaskFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  category,
  onCategoryChange,
  sort,
  onSortChange,
  order,
  onOrderToggle,
  onClear,
  hasActiveFilters,
}) {
  return (
    <div className="card p-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <div className="relative min-w-0 flex-1">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search tasks by title…"
            aria-label="Search tasks by title"
            maxLength={100}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 hover:border-slate-300 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 focus-visible:ring-offset-0"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 xl:flex xl:items-center">
          <Select
            aria-label="Filter by status"
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
            className="min-w-0 xl:w-36"
          >
            <option value="">All statuses</option>
            {TASK_STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filter by priority"
            value={priority}
            onChange={(event) => onPriorityChange(event.target.value)}
            className="min-w-0 xl:w-36"
          >
            <option value="">All priorities</option>
            {TASK_PRIORITIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filter by category"
            value={category}
            onChange={(event) => onCategoryChange(event.target.value)}
            className="min-w-0 xl:w-36"
          >
            <option value="">All categories</option>
            {TASK_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>

          <div className="col-span-2 flex min-w-0 items-center gap-2 sm:col-span-1 xl:contents">
            <Select
              aria-label="Sort tasks by"
              value={sort}
              onChange={(event) => onSortChange(event.target.value)}
              className="min-w-0 flex-1 xl:w-40 xl:flex-none"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <button
              type="button"
              onClick={onOrderToggle}
              className="inline-flex h-[42px] shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 shadow-sm transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
              aria-label={`Sort ${order === 'asc' ? 'ascending' : 'descending'}. Click to reverse.`}
              title={`Currently sorting ${order === 'asc' ? 'ascending' : 'descending'}`}
            >
              <ArrowUpDownIcon className="h-4 w-4" />
              {order === 'asc' ? 'Asc' : 'Desc'}
            </button>
          </div>
        </div>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            icon={XIcon}
            onClick={onClear}
            className="w-fit shrink-0 text-slate-500"
          >
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}
