import { User } from '../models/User';
import { generateToken } from '../utils/jwt';
import { ValidationError, UnauthorizedError } from '../utils/errors';

interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  role?: string;
  hostel?: string;
  roomNumber?: string;
  assignedHostel?: string;
}

export async function register(data: RegisterData) {
  const existing = await User.findOne({ email: data.email });
  if (existing) throw new ValidationError('Email already registered');

  const allowedRoles = ['student', 'hostel_admin', 'college_admin'];
  const role = allowedRoles.includes(data.role ?? '') ? data.role : 'student';
  const user = await User.create({ ...data, role });
  const token = generateToken(String(user._id), user.email, user.role, user.fullName);
  return { token, user: user.toJSON() };
}

export async function login(email: string, password: string) {
  const user = await User.findOne({ email });
  if (!user) throw new UnauthorizedError('Invalid credentials');

  const valid = await user.comparePassword(password);
  if (!valid) throw new UnauthorizedError('Invalid credentials');

  user.lastLogin = new Date();
  await user.save();

  const token = generateToken(String(user._id), user.email, user.role, user.fullName, user.assignedHostel);
  return { token, user: user.toJSON() };
}

export async function getProfile(userId: string) {
  const user = await User.findById(userId).select('-password');
  if (!user) throw new UnauthorizedError('User not found');
  return user;
}

export async function updateProfile(userId: string, data: Partial<RegisterData & { phoneNumber?: string }>) {
  const user = await User.findByIdAndUpdate(
    userId,
    { $set: data },
    { new: true, runValidators: true }
  ).select('-password');
  if (!user) throw new UnauthorizedError('User not found');
  return user;
}
