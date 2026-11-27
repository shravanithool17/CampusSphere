import api from '../lib/axios';
import type { CampusPulse } from '../types';

export async function getCampusPulse(): Promise<CampusPulse> {
  const res = await api.get<{ success: boolean; data: CampusPulse }>('/analytics/pulse');
  return res.data.data;
}
