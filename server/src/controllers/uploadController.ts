import { Request, Response, NextFunction } from 'express';
import { generatePresignedUploadUrl } from '../services/s3Service';
import { sendSuccess } from '../utils/responses';
import { ValidationError } from '../utils/errors';

export async function getPresignedUrl(req: Request, res: Response, next: NextFunction) {
  try {
    const { mimeType } = req.body;
    if (!mimeType) throw new ValidationError('mimeType is required');
    const result = await generatePresignedUploadUrl(mimeType);
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
}
