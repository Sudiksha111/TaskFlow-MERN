export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed'];
export const TASK_PRIORITIES = ['Low', 'Medium', 'High'];
export const TASK_CATEGORIES = [
  'Work',
  'Personal',
  'Study',
  'Health',
  'Finance',
  'Shopping',
  'Other',
];

export const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Created date' },
  { value: 'dueDate', label: 'Due date' },
  { value: 'title', label: 'Title' },
  { value: 'priority', label: 'Priority' },
  { value: 'updatedAt', label: 'Last updated' },
];

export const TASKS_PER_PAGE = 8;

export const TOKEN_STORAGE_KEY = 'taskflow_token';

export const ROUTE_TITLES = [
  { pattern: /^\/dashboard$/, title: 'Dashboard' },
  { pattern: /^\/tasks$/, title: 'My Tasks' },
  { pattern: /^\/tasks\/[^/]+$/, title: 'Task Details' },
  { pattern: /^\/profile$/, title: 'Profile & Settings' },
];
