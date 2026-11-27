export type UserRole = 'student' | 'hostel_admin' | 'college_admin';

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
  fullName: string;
  assignedHostel?: string;
  iat?: number;
  exp?: number;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}
