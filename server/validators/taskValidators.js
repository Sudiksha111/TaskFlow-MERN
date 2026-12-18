import { body, query } from 'express-validator';
import {
  SORT_ORDERS,
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_SORT_FIELDS,
  TASK_STATUSES,
} from '../utils/constants.js';

const titleRule = (optional = false) => {
  const rule = body('title').trim();
  return (optional ? rule.optional() : rule.notEmpty().withMessage('Title is required'))
    .isLength({ min: 1, max: 120 })
    .withMessage('Title must be between 1 and 120 characters');
};

const descriptionRule = body('description')
  .optional({ values: 'null' })
  .isString()
  .withMessage('Description must be text')
  .isLength({ max: 1000 })
  .withMessage('Description cannot exceed 1000 characters');

const categoryRule = body('category')
  .optional()
  .isIn(TASK_CATEGORIES)
  .withMessage(`Category must be one of: ${TASK_CATEGORIES.join(', ')}`);

const priorityRule = body('priority')
  .optional()
  .isIn(TASK_PRIORITIES)
  .withMessage(`Priority must be one of: ${TASK_PRIORITIES.join(', ')}`);

const statusRule = body('status')
  .optional()
  .isIn(TASK_STATUSES)
  .withMessage(`Status must be one of: ${TASK_STATUSES.join(', ')}`);

const dueDateRule = body('dueDate')
  .optional({ values: 'falsy' })
  .isISO8601()
  .withMessage('Due date must be a valid date')
  .toDate();

export const createTaskValidation = [
  titleRule(),
  descriptionRule,
  categoryRule,
  priorityRule,
  statusRule,
  dueDateRule,
];

export const updateTaskValidation = [
  titleRule(true),
  descriptionRule,
  categoryRule,
  priorityRule,
  statusRule,
  dueDateRule,
];

export const updateStatusValidation = [
  body('status')
    .exists()
    .withMessage('Status is required')
    .isIn(TASK_STATUSES)
    .withMessage(`Status must be one of: ${TASK_STATUSES.join(', ')}`),
];

export const taskQueryValidation = [
  query('search').optional().isString().trim().isLength({ max: 100 }),
  query('status').optional().isIn(TASK_STATUSES),
  query('priority').optional().isIn(TASK_PRIORITIES),
  query('category').optional().isIn(TASK_CATEGORIES),
  query('sort').optional().isIn(TASK_SORT_FIELDS),
  query('order').optional().isIn(SORT_ORDERS),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer').toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt(),
];
