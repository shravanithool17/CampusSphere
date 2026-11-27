import { Request, Response, NextFunction } from 'express';
import * as complaintService from '../services/complaintService';
import { sendSuccess, sendCreated, sendPaginated } from '../utils/responses';

export async function getComplaints(req: Request, res: Response, next: NextFunction) {
  try {
    const { status, category, hostel, priority, overdue, page, limit } = req.query as Record<string, string>;
    const pageNum = page ? parseInt(page) : 1;
    const limitNum = limit ? parseInt(limit) : 20;
    const result = await complaintService.getComplaints(
      { status, category, hostel, priority, overdue: overdue === 'true', page: pageNum, limit: limitNum },
      req.user!.userId,
      req.user!.role,
      req.user!.assignedHostel
    );
    sendPaginated(res, result.complaints, {
      total: result.total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(result.total / limitNum),
    });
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
      req.user!.fullName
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
      req.user!.userId,
      req.user!.role,
      req.user!.assignedHostel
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
    const stats = await complaintService.getComplaintStats(req.user!.userId, req.user!.role, req.user!.assignedHostel);
    sendSuccess(res, stats);
  } catch (err) {
    next(err);
  }
}
