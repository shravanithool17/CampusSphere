import mongoose, { Document, Schema } from 'mongoose';

export type AnnouncementCategory = 'Academic' | 'Hostel' | 'General' | 'Exam' | 'Events';

export interface IAnnouncement extends Document {
  title: string;
  content: string;
  category: AnnouncementCategory;
  author: mongoose.Types.ObjectId;
  isImportant: boolean;
  views: number;
  publishedAt: Date;
  tags: string[];
  attachmentUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AnnouncementSchema = new Schema<IAnnouncement>(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    category: {
      type: String,
      enum: ['Academic', 'Hostel', 'General', 'Exam', 'Events'],
      required: true,
    },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    isImportant: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
    publishedAt: { type: Date, default: Date.now },
    tags: [{ type: String, trim: true }],
    attachmentUrl: { type: String },
  },
  { timestamps: true }
);

AnnouncementSchema.index({ title: 'text', content: 'text' });
AnnouncementSchema.index({ category: 1 });
AnnouncementSchema.index({ publishedAt: -1 });
AnnouncementSchema.index({ author: 1 });

export const Announcement = mongoose.model<IAnnouncement>('Announcement', AnnouncementSchema);
