import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
  updateTaskStatus,
} from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import {
  createTaskValidation,
  taskQueryValidation,
  updateStatusValidation,
  updateTaskValidation,
} from '../validators/taskValidators.js';

const router = Router();

// Every task route requires a valid JWT.
router.use(protect);

router
  .route('/')
  .get(taskQueryValidation, validate, getTasks)
  .post(createTaskValidation, validate, createTask);

router.patch('/:id/status', updateStatusValidation, validate, updateTaskStatus);

router
  .route('/:id')
  .get(getTaskById)
  .put(updateTaskValidation, validate, updateTask)
  .delete(deleteTask);

export default router;
