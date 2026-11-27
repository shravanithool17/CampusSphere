import { Complaint } from '../models/Complaint';
import { NotFoundError, ForbiddenError } from '../utils/errors';

interface ComplaintFilters {
  status?: string;
  category?: string;
  hostel?: string;
  priority?: string;
  page?: number;
  limit?: number;
}

export async function getComplaints(
  filters: ComplaintFilters,
  userId: string,
  userRole: string
) {
  const { status, category, hostel, priority, page = 1, limit = 20 } = filters;
  const query: Record<string, unknown> = {};

  if (userRole === 'student') query.studentId = userId;
  if (status) query.status = status;
  if (category) query.category = category;
  if (hostel) query.hostel = hostel;
  if (priority) query.priority = priority;

  const skip = (page - 1) * limit;
  const [complaints, total] = await Promise.all([
    Complaint.find(query).sort({ submittedAt: -1 }).skip(skip).limit(limit),
    Complaint.countDocuments(query),
  ]);

  return { complaints, total, page, hasMore: skip + complaints.length < total };
}

export async function getComplaintById(id: string, userId: string, userRole: string) {
  const complaint = await Complaint.findById(id);
  if (!complaint) throw new NotFoundError('Complaint not found');
  if (userRole === 'student' && String(complaint.studentId) !== userId) throw new ForbiddenError();
  return complaint;
}

export async function createComplaint(
  data: {
    category: string;
    hostel: string;
    roomNumber: string;
    description: string;
    imageUrl?: string;
  },
  studentId: string,
  studentName: string
) {
  return Complaint.create({ ...data, studentId, studentName, status: 'Submitted' });
}

export async function updateComplaint(
  id: string,
  data: { status?: string; priority?: string; resolutionNotes?: string },
  adminId: string
) {
  const complaint = await Complaint.findById(id);
  if (!complaint) throw new NotFoundError('Complaint not found');

  if (data.status) complaint.status = data.status as typeof complaint.status;
  if (data.priority) complaint.priority = data.priority as typeof complaint.priority;
  if (data.resolutionNotes !== undefined) complaint.resolutionNotes = data.resolutionNotes;

  if (data.status === 'Resolved') {
    complaint.resolvedAt = new Date();
    complaint.resolvedBy = adminId as unknown as typeof complaint.resolvedBy;
  }

  await complaint.save();
  return complaint;
}

export async function deleteComplaint(id: string) {
  const complaint = await Complaint.findById(id);
  if (!complaint) throw new NotFoundError('Complaint not found');
  await complaint.deleteOne();
}

export async function getComplaintStats(userId?: string, userRole?: string) {
  const match: Record<string, unknown> = {};
  if (userRole === 'student' && userId) match.studentId = userId;

  const stats = await Complaint.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        submitted: { $sum: { $cond: [{ $eq: ['$status', 'Submitted'] }, 1, 0] } },
        underReview: { $sum: { $cond: [{ $eq: ['$status', 'Under Review'] }, 1, 0] } },
        inProgress: { $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] } },
        resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } },
      },
    },
  ]);

  return stats[0] ?? { total: 0, submitted: 0, underReview: 0, inProgress: 0, resolved: 0 };
}
