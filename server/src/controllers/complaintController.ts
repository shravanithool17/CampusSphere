import { Request, Response, NextFunction } from 'express';
import * as complaintService from '../services/complaintService';
import { sendSuccess, sendCreated } from '../utils/responses';

export async function getComplaints(req: Request, res: Response, next: NextFunction) {
  try {
    const { status, category, hostel, priority, page, limit } = req.query as Record<string, string>;
    const result = await complaintService.getComplaints(
      {
        status,
        category,
        hostel,
        priority,
        page: page ? parseInt(page) : 1,
        limit: limit ? parseInt(limit) : 20,
      },
      req.user!.userId,
      req.user!.role
    );
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
}

export async function getComplaintById(req: Request, res: Response, next: NextFunction) {
  try {
    const complaint = await complaintService.getComplaintById(
      req.params.id,
      req.user!.userId,
      req.user!.role
    );
    sendSuccess(res, { complaint });
  } catch (err) {
    next(err);
  }
}

export async function createComplaint(req: Request, res: Response, next: NextFunction) {
  try {
    const complaint = await complaintService.createComplaint(
      req.body,
      req.user!.userId,
      req.user!.email
    );
    sendCreated(res, { complaint }, 'Complaint submitted');
  } catch (err) {
    next(err);
  }
}

export async function updateComplaint(req: Request, res: Response, next: NextFunction) {
  try {
    const complaint = await complaintService.updateComplaint(
      req.params.id,
      req.body,
      req.user!.userId
    );
    sendSuccess(res, { complaint }, 'Complaint updated');
  } catch (err) {
    next(err);
  }
}

export async function deleteComplaint(req: Request, res: Response, next: NextFunction) {
  try {
    await complaintService.deleteComplaint(req.params.id);
    sendSuccess(res, null, 'Complaint deleted');
  } catch (err) {
    next(err);
  }
}

export async function getStats(req: Request, res: Response, next: NextFunction) {
  try {
    const stats = await complaintService.getComplaintStats(req.user!.userId, req.user!.role);
    sendSuccess(res, { stats });
  } catch (err) {
    next(err);
  }
}
