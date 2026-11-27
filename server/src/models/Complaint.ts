import mongoose, { Document, Schema } from 'mongoose';

export type ComplaintCategory = 'Plumbing' | 'Electricity' | 'Furniture' | 'Cleanliness' | 'Other';
export type ComplaintStatus = 'Submitted' | 'Under Review' | 'In Progress' | 'Resolved';
export type ComplaintPriority = 'Low' | 'Medium' | 'High';

export interface IAiSuggestions {
  suggestedCategory?: string;
  suggestedPriority?: string;
  summary?: string;
  department?: string;
  duplicateIds?: string[];
  confidence?: number;
  source: 'ai' | 'rule-based';
  analyzedAt: Date;
}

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
  locationId?: mongoose.Types.ObjectId;
  locationCode?: string;
  slaDeadline?: Date;
  aiSuggestions?: IAiSuggestions;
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
    locationId: { type: Schema.Types.ObjectId, ref: 'CampusLocation' },
    locationCode: { type: String },
    slaDeadline: { type: Date },
    aiSuggestions: {
      suggestedCategory: String,
      suggestedPriority: String,
      summary: String,
      department: String,
      duplicateIds: [String],
      confidence: Number,
      source: { type: String, enum: ['ai', 'rule-based'] },
      analyzedAt: Date,
    },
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
ComplaintSchema.index({ locationId: 1 });
ComplaintSchema.index({ slaDeadline: 1 });

export const Complaint = mongoose.model<IComplaint>('Complaint', ComplaintSchema);
