import { Router } from 'express';
import { changePassword, getProfile, updateProfile } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import { changePasswordValidation, updateProfileValidation } from '../validators/userValidators.js';

const router = Router();

router.use(protect);

router
  .route('/profile')
  .get(getProfile)
  .put(updateProfileValidation, validate, updateProfile);

router.put('/change-password', changePasswordValidation, validate, changePassword);

export default router;
