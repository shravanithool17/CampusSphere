import api from '../lib/axios';
import type { Announcement, AnnouncementCategory, ApiResponse, PaginatedResponse } from '../types';

export interface AnnouncementFilters {
  category?: AnnouncementCategory | '';
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreateAnnouncementPayload {
  title: string;
  content: string;
  category: AnnouncementCategory;
  isImportant?: boolean;
  tags?: string[];
}

export async function getAnnouncements(filters: AnnouncementFilters = {}) {
  const params = new URLSearchParams();
  if (filters.category) params.set('category', filters.category);
  if (filters.search) params.set('search', filters.search);
  if (filters.page) params.set('page', String(filters.page));
  if (filters.limit) params.set('limit', String(filters.limit));
  const { data } = await api.get<PaginatedResponse<Announcement>>(
    `/announcements?${params.toString()}`
  );
  return data;
}

export async function getAnnouncementById(id: string) {
  const { data } = await api.get<ApiResponse<Announcement>>(`/announcements/${id}`);
  return data.data;
}

export async function createAnnouncement(payload: CreateAnnouncementPayload) {
  const { data } = await api.post<ApiResponse<Announcement>>('/announcements', payload);
  return data.data;
}

export async function deleteAnnouncement(id: string) {
  await api.delete(`/announcements/${id}`);
}
