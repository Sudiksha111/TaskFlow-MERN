import Task from '../models/Task.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { TASK_PRIORITIES } from '../utils/constants.js';

/**
 * GET /api/dashboard/stats
 * Aggregates everything the dashboard needs from the user's real task data.
 */
export const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [total, pending, inProgress, completed, overdue, recentTasks, upcomingDeadlines, priorityRows] =
    await Promise.all([
      Task.countDocuments({ user: userId }),
      Task.countDocuments({ user: userId, status: 'Pending' }),
      Task.countDocuments({ user: userId, status: 'In Progress' }),
      Task.countDocuments({ user: userId, status: 'Completed' }),
      Task.countDocuments({
        user: userId,
        status: { $ne: 'Completed' },
        dueDate: { $ne: null, $lt: startOfToday },
      }),
      Task.find({ user: userId }).sort({ createdAt: -1 }).limit(5),
      Task.find({
        user: userId,
        status: { $ne: 'Completed' },
        dueDate: { $ne: null, $gte: startOfToday },
      })
        .sort({ dueDate: 1 })
        .limit(5),
      Task.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
    ]);

  const priorityBreakdown = TASK_PRIORITIES.reduce((acc, priority) => {
    acc[priority] = priorityRows.find((row) => row._id === priority)?.count || 0;
    return acc;
  }, {});

  res.status(200).json({
    success: true,
    data: {
      stats: {
        total,
        pending,
        inProgress,
        completed,
        overdue,
        completionRate: total === 0 ? 0 : Math.round((completed / total) * 100),
      },
      recentTasks,
      upcomingDeadlines,
      priorityBreakdown,
    },
  });
});
