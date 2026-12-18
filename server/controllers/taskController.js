import Task from '../models/Task.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const EDITABLE_FIELDS = ['title', 'description', 'category', 'priority', 'status', 'dueDate'];

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * POST /api/tasks
 */
export const createTask = asyncHandler(async (req, res) => {
  const { title, description, category, priority, status, dueDate } = req.body;

  const task = await Task.create({
    user: req.user._id,
    title,
    description: description ?? '',
    category,
    priority,
    status,
    dueDate: dueDate ? new Date(dueDate) : null,
  });

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: { task },
  });
});

/**
 * GET /api/tasks?search=&status=&priority=&category=&sort=&order=&page=&limit=
 * Always scoped to the authenticated user.
 */
export const getTasks = asyncHandler(async (req, res) => {
  const { search, status, priority, category, sort = 'createdAt', order = 'desc' } = req.query;

  const page = req.query.page || 1;
  const limit = req.query.limit || 20;

  const filter = { user: req.user._id };

  if (search) {
    filter.title = { $regex: escapeRegExp(search), $options: 'i' };
  }
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (category) filter.category = category;

  const sortDirection = order === 'asc' ? 1 : -1;
  const skip = (page - 1) * limit;

  // Sorting by deadline keeps unscheduled tasks at the bottom in both
  // directions, otherwise "no due date" would rank as most urgent.
  const taskQuery =
    sort === 'dueDate'
      ? Task.aggregate([
          { $match: filter },
          { $addFields: { _missingDueDate: { $eq: ['$dueDate', null] } } },
          { $sort: { _missingDueDate: 1, dueDate: sortDirection, _id: sortDirection } },
          { $skip: skip },
          { $limit: limit },
          { $project: { _missingDueDate: 0 } },
        ])
      : Task.find(filter)
          .sort({ [sort]: sortDirection, _id: sortDirection })
          .skip(skip)
          .limit(limit);

  const [tasks, total] = await Promise.all([taskQuery, Task.countDocuments(filter)]);

  res.status(200).json({
    success: true,
    data: {
      tasks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    },
  });
});

/**
 * GET /api/tasks/:id
 * The user filter guarantees users can never read another user's task.
 */
export const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  res.status(200).json({ success: true, data: { task } });
});

/**
 * PUT /api/tasks/:id
 * Partial updates are supported; only whitelisted fields are applied.
 */
export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  for (const field of EDITABLE_FIELDS) {
    if (req.body[field] === undefined) continue;

    if (field === 'dueDate') {
      task.dueDate = req.body.dueDate ? new Date(req.body.dueDate) : null;
    } else {
      task[field] = req.body[field];
    }
  }

  await task.save();

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    data: { task },
  });
});

/**
 * PATCH /api/tasks/:id/status
 */
export const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  task.status = req.body.status;
  await task.save();

  res.status(200).json({
    success: true,
    message: `Task marked as ${task.status}`,
    data: { task },
  });
});

/**
 * DELETE /api/tasks/:id
 */
export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
    data: { id: task._id },
  });
});
