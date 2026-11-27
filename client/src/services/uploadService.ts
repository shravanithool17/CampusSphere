import axios from 'axios';
import api from '../lib/axios';

interface PresignedUrlResponse {
  uploadUrl: string;
  key: string;
  fileUrl: string;
}

export async function getPresignedUrl(mimeType: string): Promise<PresignedUrlResponse> {
  const { data } = await api.post<{ success: boolean; data: PresignedUrlResponse }>(
    '/upload/presigned',
    { mimeType }
  );
  return data.data;
}

export async function uploadToS3(uploadUrl: string, file: File): Promise<void> {
  await axios.put(uploadUrl, file, {
    headers: { 'Content-Type': file.type },
  });
}
