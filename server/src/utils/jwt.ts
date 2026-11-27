import jwt from 'jsonwebtoken';
import { JwtPayload, UserRole } from '../types/index';

const SECRET = () => {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error('JWT_SECRET is not defined');
  return s;
};

export function generateToken(
  userId: string,
  email: string,
  role: UserRole,
  fullName: string,
  assignedHostel?: string
): string {
  const payload: Record<string, unknown> = { userId, email, role, fullName };
  if (assignedHostel) payload.assignedHostel = assignedHostel;
  return jwt.sign(payload, SECRET(), { expiresIn: '24h' });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, SECRET()) as JwtPayload;
}
