import api from '../lib/axios';
import type {
  Complaint,
  ComplaintCategory,
  ComplaintStatus,
  ComplaintPriority,
  ComplaintStats,
  ApiResponse,
  PaginatedResponse,
} from '../types';

export interface ComplaintFilters {
  status?: ComplaintStatus | '';
  category?: ComplaintCategory | '';
  hostel?: string;
  page?: number;
  limit?: number;
}

export interface CreateComplaintPayload {
  category: ComplaintCategory;
  hostel: string;
  roomNumber: string;
  description: string;
  imageUrl?: string;
  locationCode?: string;
}

export interface UpdateComplaintPayload {
  status?: ComplaintStatus;
  priority?: ComplaintPriority;
  resolutionNotes?: string;
}

export async function getComplaints(filters: ComplaintFilters = {}) {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.category) params.set('category', filters.category);
  if (filters.hostel) params.set('hostel', filters.hostel);
  if (filters.page) params.set('page', String(filters.page));
  if (filters.limit) params.set('limit', String(filters.limit));
  const { data } = await api.get<PaginatedResponse<Complaint>>(
    `/complaints?${params.toString()}`
  );
  return data;
}

export async function getComplaintById(id: string) {
  const { data } = await api.get<ApiResponse<Complaint>>(`/complaints/${id}`);
  return data.data;
}

export async function createComplaint(payload: CreateComplaintPayload) {
  const { data } = await api.post<ApiResponse<Complaint>>('/complaints', payload);
  return data.data;
}

export async function updateComplaint(id: string, payload: UpdateComplaintPayload) {
  const { data } = await api.put<ApiResponse<Complaint>>(`/complaints/${id}`, payload);
  return data.data;
}

export async function deleteComplaint(id: string) {
  await api.delete(`/complaints/${id}`);
}

export async function getComplaintStats() {
  const { data } = await api.get<ApiResponse<ComplaintStats>>('/complaints/stats');
  return data.data;
}
