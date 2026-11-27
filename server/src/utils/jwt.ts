import jwt from 'jsonwebtoken';
import { JwtPayload, UserRole } from '../types/index';

const SECRET = () => {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error('JWT_SECRET is not defined');
  return s;
};

export function generateToken(userId: string, email: string, role: UserRole): string {
  return jwt.sign({ userId, email, role }, SECRET(), { expiresIn: '24h' });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, SECRET()) as JwtPayload;
}
