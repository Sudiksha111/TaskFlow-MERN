import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateToken } from '../utils/generateToken.js';

/**
 * POST /api/auth/register
 * Creates an account, hashes the password via the model hook and returns a JWT.
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const user = await User.create({ name, email, password });
  const token = generateToken(user._id);

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: { token, user },
  });
});

/**
 * POST /api/auth/login
 * Uses the same message for unknown emails and wrong passwords so the API does
 * not reveal which accounts exist.
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  const isMatch = user ? await user.comparePassword(password) : false;

  if (!user || !isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = generateToken(user._id);
  user.password = undefined;

  res.status(200).json({
    success: true,
    message: 'Logged in successfully',
    data: { token, user },
  });
});

/**
 * GET /api/auth/me
 * Returns the authenticated user. Used to restore sessions on page reload.
 */
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: { user: req.user } });
});
