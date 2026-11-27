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
  assignedTo?: string;
  resolutionNotes?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  submittedAt: string;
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
