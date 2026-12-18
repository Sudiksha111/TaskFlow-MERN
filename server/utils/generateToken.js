import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/**
 * Signs a JWT containing the user id. Kept in one place so token lifetime and
 * payload shape stay consistent.
 */
export function generateToken(userId) {
  return jwt.sign({ id: userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}
