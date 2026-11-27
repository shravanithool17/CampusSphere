import { Response } from 'express';

export function sendSuccess<T>(res: Response, data: T, message?: string, statusCode = 200) {
  res.status(statusCode).json({ success: true, data, ...(message && { message }) });
}

export function sendCreated<T>(res: Response, data: T, message = 'Created') {
  sendSuccess(res, data, message, 201);
}
