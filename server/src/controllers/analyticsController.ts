import { Request, Response, NextFunction } from 'express';
import { getCampusPulse } from '../services/analyticsService';
import { sendSuccess } from '../utils/responses';

export async function pulse(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await getCampusPulse(req.user!.role, req.user!.assignedHostel);
    sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}
