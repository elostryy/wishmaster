import * as jwt from 'jsonwebtoken';
import { config } from '../config';

const SECRET_KEY = config.SECRET_KEY;

export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, SECRET_KEY);
  } catch (error) {
    throw new Error('Invalid token');
  }
}

export function generateToken(user: any): string {
  const payload = { username: user.username, type: user.role };
  return jwt.sign(payload, SECRET_KEY, { expiresIn: '1h' });
}
