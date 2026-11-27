import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcrypt';
import { UserRole } from '../types/index';

export interface IUser extends Document {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
  hostel?: string;
  roomNumber?: string;
  phoneNumber?: string;
  department?: string;
  assignedHostel?: string;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8 },
    fullName: { type: String, required: true, trim: true },
    role: { type: String, enum: ['student', 'hostel_admin', 'college_admin'], default: 'student' },
    hostel: { type: String, trim: true },
    roomNumber: { type: String, trim: true },
    phoneNumber: { type: String, trim: true },
    department: { type: String, trim: true },
    assignedHostel: { type: String, trim: true },
    isVerified: { type: Boolean, default: false },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);

UserSchema.index({ role: 1 });
UserSchema.index({ createdAt: -1 });

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

UserSchema.methods.comparePassword = async function (candidate: string): Promise<boolean> {
  return bcrypt.compare(candidate, this.password);
};

UserSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete (ret as unknown as Record<string, unknown>).password;
    return ret;
  },
});

export const User = mongoose.model<IUser>('User', UserSchema);
