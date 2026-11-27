import { S3Client } from '@aws-sdk/client-s3';

export const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  // Credentials are auto-resolved from IAM execution role in Lambda.
  // For local dev, the SDK picks up AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY from .env.
});

export const S3_BUCKET = process.env.S3_BUCKET_NAME || '';
