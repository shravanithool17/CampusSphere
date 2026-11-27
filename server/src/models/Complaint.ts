import mongoose, { Document, Schema } from 'mongoose';

export type ComplaintCategory = 'Plumbing' | 'Electricity' | 'Furniture' | 'Cleanliness' | 'Other';
export type ComplaintStatus = 'Submitted' | 'Under Review' | 'In Progress' | 'Resolved';
export type ComplaintPriority = 'Low' | 'Medium' | 'High';

export interface IComplaint extends Document {
  studentId: mongoose.Types.ObjectId;
  studentName: string;
  category: ComplaintCategory;
  hostel: string;
  roomNumber: string;
  description: string;
  imageUrl?: string;
  status: ComplaintStatus;
  priority?: ComplaintPriority;
  assignedTo?: mongoose.Types.ObjectId;
  resolutionNotes?: string;
  resolvedAt?: Date;
  resolvedBy?: mongoose.Types.ObjectId;
  submittedAt: Date;
  estimatedCompletionDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ComplaintSchema = new Schema<IComplaint>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    studentName: { type: String, required: true },
    category: {
      type: String,
      enum: ['Plumbing', 'Electricity', 'Furniture', 'Cleanliness', 'Other'],
      required: true,
    },
    hostel: { type: String, required: true, trim: true },
    roomNumber: { type: String, required: true, trim: true },
    description: { type: String, required: true, maxlength: 1000 },
    imageUrl: { type: String },
    status: {
      type: String,
      enum: ['Submitted', 'Under Review', 'In Progress', 'Resolved'],
      default: 'Submitted',
    },
    priority: { type: String, enum: ['Low', 'Medium', 'High'] },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
    resolutionNotes: { type: String },
    resolvedAt: { type: Date },
    resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    submittedAt: { type: Date, default: Date.now },
    estimatedCompletionDate: { type: Date },
  },
  { timestamps: true }
);

ComplaintSchema.index({ studentId: 1 });
ComplaintSchema.index({ hostel: 1 });
ComplaintSchema.index({ status: 1 });
ComplaintSchema.index({ category: 1 });
ComplaintSchema.index({ priority: 1 });
ComplaintSchema.index({ submittedAt: -1 });

export const Complaint = mongoose.model<IComplaint>('Complaint', ComplaintSchema);
