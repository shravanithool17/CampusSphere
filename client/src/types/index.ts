export type UserRole = 'student' | 'hostel_admin' | 'college_admin';

export interface User {
  _id: string;
  email: string;
  fullName: string;
  role: UserRole;
  hostel?: string;
  roomNumber?: string;
  phoneNumber?: string;
  department?: string;
  assignedHostel?: string;
  isVerified: boolean;
  createdAt: string;
}

export type AnnouncementCategory = 'Academic' | 'Hostel' | 'General' | 'Exam' | 'Events';

export interface Announcement {
  _id: string;
  title: string;
  content: string;
  category: AnnouncementCategory;
  author: { _id: string; fullName: string; email: string };
  isImportant: boolean;
  views: number;
  publishedAt: string;
  tags: string[];
  attachmentUrl?: string;
}

export type ComplaintStatus = 'Submitted' | 'Under Review' | 'In Progress' | 'Resolved';
export type ComplaintPriority = 'Low' | 'Medium' | 'High';
export type ComplaintCategory = 'Plumbing' | 'Electricity' | 'Furniture' | 'Cleanliness' | 'Other';

export interface AiSuggestions {
  suggestedCategory?: string;
  suggestedPriority?: string;
  summary?: string;
  department?: string;
  duplicateIds?: string[];
  confidence?: number;
  source: 'ai' | 'rule-based';
  analyzedAt: string;
}

export interface Complaint {
  _id: string;
  studentId: string;
  studentName: string;
  category: ComplaintCategory;
  hostel: string;
  roomNumber: string;
  description: string;
  imageUrl?: string;
  status: ComplaintStatus;
  priority: ComplaintPriority;
  locationId?: string;
  locationCode?: string;
  slaDeadline?: string;
  aiSuggestions?: AiSuggestions;
  assignedTo?: string;
  resolutionNotes?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  submittedAt: string;
}

export type FacilityType =
  | 'Washroom' | 'Common Room' | 'Corridor' | 'Laundry' | 'Parking'
  | 'Gym' | 'Cafeteria' | 'Library' | 'Lab' | 'Classroom' | 'Other';

export interface CampusLocation {
  _id: string;
  locationCode: string;
  name: string;
  hostel: string;
  building?: string;
  floor?: string;
  facilityType: FacilityType;
  description?: string;
  isActive: boolean;
  createdAt: string;
}

export interface CampusPulse {
  summary: {
    totalPending: number;
    resolved: number;
    overdue: number;
    avgResolutionHours: number | null;
  };
  byStatus: { name: string; value: number }[];
  byCategory: { name: string; value: number }[];
  byHostel: { hostel: string; total: number; resolved: number; pending: number }[];
  hotspots: { _id: string; count: number; name?: string; hostel?: string; locationCode?: string }[];
  repeatLocations: { _id: string; count: number; name?: string; hostel?: string }[];
}

export interface ComplaintStats {
  total: number;
  submitted: number;
  underReview: number;
  inProgress: number;
  resolved: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: Pagination;
}
