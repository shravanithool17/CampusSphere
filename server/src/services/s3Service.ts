import { PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3Client, S3_BUCKET } from '../config/aws';
import { v4 as uuidv4 } from 'uuid';
import { ValidationError } from '../utils/errors';

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
};

export function validateImageType(mimeType: string): boolean {
  return mimeType in ALLOWED_TYPES;
}

export async function generatePresignedUploadUrl(
  mimeType: string
): Promise<{ uploadUrl: string; key: string; fileUrl: string }> {
  if (!validateImageType(mimeType)) {
    throw new ValidationError('Only JPG and PNG images are allowed');
  }
  const ext = ALLOWED_TYPES[mimeType];
  const key = `complaints/${uuidv4()}.${ext}`;

  const command = new PutObjectCommand({
    Bucket: S3_BUCKET,
    Key: key,
    ContentType: mimeType,
  });

  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 900 }); // 15 minutes
  const fileUrl = `https://${S3_BUCKET}.s3.${process.env.AWS_REGION || 'us-east-1'}.amazonaws.com/${key}`;

  return { uploadUrl, key, fileUrl };
}

export async function deleteFile(key: string): Promise<void> {
  await s3Client.send(new DeleteObjectCommand({ Bucket: S3_BUCKET, Key: key }));
}
