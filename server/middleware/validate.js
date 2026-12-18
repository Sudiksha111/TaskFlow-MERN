import { validationResult } from 'express-validator';
import ApiError from '../utils/ApiError.js';

/**
 * Collects express-validator errors and forwards a single structured 422
 * response. Controllers can then assume the payload is well formed.
 */
export function validate(req, _res, next) {
  const result = validationResult(req);

  if (result.isEmpty()) return next();

  const details = result.array().map((error) => ({
    field: error.path,
    message: error.msg,
  }));

  return next(new ApiError(422, 'Validation failed', details));
}
