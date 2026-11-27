import { User } from '../models/User';
import { generateToken } from '../utils/jwt';
import { ValidationError, UnauthorizedError } from '../utils/errors';

interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  hostel?: string;
  roomNumber?: string;
}

export async function register(data: RegisterData) {
  const existing = await User.findOne({ email: data.email });
  if (existing) throw new ValidationError('Email already registered');

  const user = await User.create({ ...data, role: 'student' });
  const token = generateToken(String(user._id), user.email, user.role);
  return { token, user: user.toJSON() };
}

export async function login(email: string, password: string) {
  const user = await User.findOne({ email });
  if (!user) throw new UnauthorizedError('Invalid credentials');

  const valid = await user.comparePassword(password);
  if (!valid) throw new UnauthorizedError('Invalid credentials');

  user.lastLogin = new Date();
  await user.save();

  const token = generateToken(String(user._id), user.email, user.role);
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
