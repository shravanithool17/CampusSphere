import { Announcement } from '../models/Announcement';
import { NotFoundError, ForbiddenError } from '../utils/errors';

interface AnnouncementFilters {
  category?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export async function getAllAnnouncements(filters: AnnouncementFilters) {
  const { category, search, page = 1, limit = 20 } = filters;
  const query: Record<string, unknown> = {};

  if (category) query.category = category;
  if (search) query.$text = { $search: search };

  const skip = (page - 1) * limit;
  const [announcements, total] = await Promise.all([
    Announcement.find(query)
      .populate('author', 'fullName role')
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(limit),
    Announcement.countDocuments(query),
  ]);

  return { announcements, total, page, hasMore: skip + announcements.length < total };
}

export async function getAnnouncementById(id: string) {
  const announcement = await Announcement.findById(id).populate('author', 'fullName role');
  if (!announcement) throw new NotFoundError('Announcement not found');
  return announcement;
}

export async function createAnnouncement(
  data: { title: string; content: string; category: string; isImportant?: boolean; tags?: string[] },
  authorId: string
) {
  return Announcement.create({ ...data, author: authorId, publishedAt: new Date() });
}

export async function updateAnnouncement(
  id: string,
  data: Partial<{ title: string; content: string; category: string; isImportant: boolean }>,
  userId: string,
  userRole: string
) {
  const announcement = await Announcement.findById(id);
  if (!announcement) throw new NotFoundError('Announcement not found');
  if (userRole !== 'college_admin' && String(announcement.author) !== userId) {
    throw new ForbiddenError();
  }
  Object.assign(announcement, data);
  await announcement.save();
  return announcement;
}

export async function deleteAnnouncement(id: string, userId: string, userRole: string) {
  const announcement = await Announcement.findById(id);
  if (!announcement) throw new NotFoundError('Announcement not found');
  if (userRole !== 'college_admin' && String(announcement.author) !== userId) {
    throw new ForbiddenError();
  }
  await announcement.deleteOne();
}
