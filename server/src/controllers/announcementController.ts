import { Request, Response, NextFunction } from 'express';
import * as announcementService from '../services/announcementService';
import { sendSuccess, sendCreated, sendPaginated } from '../utils/responses';

export async function getAnnouncements(req: Request, res: Response, next: NextFunction) {
  try {
    const { category, search, page, limit } = req.query as Record<string, string>;
    const pageNum = page ? parseInt(page) : 1;
    const limitNum = limit ? parseInt(limit) : 20;
    const result = await announcementService.getAllAnnouncements({
      category,
      search,
      page: pageNum,
      limit: limitNum,
    });
    sendPaginated(res, result.announcements, {
      total: result.total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(result.total / limitNum),
    });
  } catch (err) {
    next(err);
  }
}

export async function getAnnouncementById(req: Request, res: Response, next: NextFunction) {
  try {
    const announcement = await announcementService.getAnnouncementById(req.params.id);
    sendSuccess(res, { announcement });
  } catch (err) {
    next(err);
  }
}

export async function createAnnouncement(req: Request, res: Response, next: NextFunction) {
  try {
    const announcement = await announcementService.createAnnouncement(
      req.body,
      req.user!.userId
    );
    sendCreated(res, { announcement }, 'Announcement created');
  } catch (err) {
    next(err);
  }
}

export async function updateAnnouncement(req: Request, res: Response, next: NextFunction) {
  try {
    const announcement = await announcementService.updateAnnouncement(
      req.params.id,
      req.body,
      req.user!.userId,
      req.user!.role
    );
    sendSuccess(res, { announcement }, 'Announcement updated');
  } catch (err) {
    next(err);
  }
}

export async function deleteAnnouncement(req: Request, res: Response, next: NextFunction) {
  try {
    await announcementService.deleteAnnouncement(
      req.params.id,
      req.user!.userId,
      req.user!.role
    );
    sendSuccess(res, null, 'Announcement deleted');
  } catch (err) {
    next(err);
  }
}
