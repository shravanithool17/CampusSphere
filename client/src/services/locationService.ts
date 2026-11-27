import api from '../lib/axios';
import type { CampusLocation, FacilityType } from '../types';

export interface CreateLocationData {
  name: string;
  hostel: string;
  building?: string;
  floor?: string;
  facilityType: FacilityType;
  description?: string;
}

export async function getLocations(): Promise<CampusLocation[]> {
  const res = await api.get<{ success: boolean; data: CampusLocation[] }>('/locations');
  return res.data.data;
}

export async function getLocationByCode(
  code: string,
): Promise<{ locationCode: string; name: string; hostel: string; building?: string; floor?: string; facilityType: string }> {
  const res = await api.get(`/locations/by-code/${code}`);
  return res.data.data;
}

export async function createLocation(data: CreateLocationData): Promise<CampusLocation> {
  const res = await api.post<{ success: boolean; data: CampusLocation }>('/locations', data);
  return res.data.data;
}

export async function updateLocation(id: string, data: Partial<CreateLocationData & { isActive: boolean }>): Promise<CampusLocation> {
  const res = await api.put<{ success: boolean; data: CampusLocation }>(`/locations/${id}`, data);
  return res.data.data;
}

export async function downloadQr(id: string, name: string): Promise<void> {
  const token = localStorage.getItem('token');
  const base = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
  const resp = await fetch(`${base}/locations/${id}/qr`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!resp.ok) throw new Error('Failed to download QR code');
  const blob = await resp.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name.replace(/\s+/g, '_')}_qr.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
