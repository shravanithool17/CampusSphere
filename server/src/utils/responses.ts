import { Response } from 'express';
import type { Pagination } from '../types';

export function sendSuccess<T>(res: Response, data: T, message?: string, statusCode = 200) {
  res.status(statusCode).json({ success: true, data, ...(message && { message }) });
}

export function sendCreated<T>(res: Response, data: T, message = 'Created') {
  sendSuccess(res, data, message, 201);
}

export function sendPaginated<T>(res: Response, data: T[], pagination: Pagination) {
  res.status(200).json({ success: true, data, pagination });
}
