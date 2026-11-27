import mongoose, { Document, Schema } from 'mongoose';

export type FacilityType =
  | 'Washroom'
  | 'Common Room'
  | 'Corridor'
  | 'Laundry'
  | 'Parking'
  | 'Gym'
  | 'Cafeteria'
  | 'Library'
  | 'Lab'
  | 'Classroom'
  | 'Other';

export interface ICampusLocation extends Document {
  locationCode: string;   // opaque UUID used in QR — not hostel/floor names
  name: string;           // display name e.g. "Floor 2 Washroom Block A"
  hostel: string;
  building?: string;
  floor?: string;
  facilityType: FacilityType;
  description?: string;
  isActive: boolean;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const CampusLocationSchema = new Schema<ICampusLocation>(
  {
    locationCode: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 200 },
    hostel: { type: String, required: true, trim: true },
    building: { type: String, trim: true },
    floor: { type: String, trim: true },
    facilityType: {
      type: String,
      enum: ['Washroom', 'Common Room', 'Corridor', 'Laundry', 'Parking', 'Gym', 'Cafeteria', 'Library', 'Lab', 'Classroom', 'Other'],
      required: true,
    },
    description: { type: String, trim: true, maxlength: 500 },
    isActive: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

CampusLocationSchema.index({ hostel: 1 });
CampusLocationSchema.index({ isActive: 1 });

export const CampusLocation = mongoose.model<ICampusLocation>('CampusLocation', CampusLocationSchema);
