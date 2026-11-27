import mongoose from 'mongoose';
import { Complaint } from '../models/Complaint';
import { CampusLocation } from '../models/CampusLocation';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { computeSlaDeadline } from '../config/sla';
import { analyzeComplaint, findPotentialDuplicates } from './aiService';

interface ComplaintFilters {
  status?: string;
  category?: string;
  hostel?: string;
  priority?: string;
  overdue?: boolean;
  page?: number;
  limit?: number;
}

export async function getComplaints(
  filters: ComplaintFilters,
  userId: string,
  userRole: string,
  userHostel?: string
) {
  const { status, category, hostel, priority, overdue, page = 1, limit = 20 } = filters;
  const query: Record<string, unknown> = {};

  if (userRole === 'student') query.studentId = userId;
  if (userRole === 'hostel_admin' && userHostel) query.hostel = userHostel;
  if (status) query.status = status;
  if (category) query.category = category;
  if (hostel && userRole !== 'hostel_admin') query.hostel = hostel;
  if (priority) query.priority = priority;
  if (overdue) {
    query.slaDeadline = { $lt: new Date() };
    query.status = { $ne: 'Resolved' };
  }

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
    locationCode?: string;
    priority?: string;
  },
  studentId: string,
  studentName: string
) {
  // Link to CampusLocation if locationCode provided
  let locationId: mongoose.Types.ObjectId | undefined;
  let hostel = data.hostel;
  if (data.locationCode) {
    const loc = await CampusLocation.findOne({ locationCode: data.locationCode, isActive: true });
    if (loc) {
      locationId = loc._id as mongoose.Types.ObjectId;
      hostel = loc.hostel; // ensure hostel matches the location
    }
  }

  // Compute SLA deadline based on priority (if provided)
  const slaDeadline = computeSlaDeadline(data.priority);

  const complaint = await Complaint.create({
    ...data,
    hostel,
    studentId,
    studentName,
    status: 'Submitted',
    ...(locationId ? { locationId } : {}),
    ...(slaDeadline ? { slaDeadline } : {}),
  });

  // Run AI analysis asynchronously (non-blocking) — do not await
  void analyzeComplaintAndSave(complaint._id.toString(), data.description, hostel, data.category);

  return complaint;
}

async function analyzeComplaintAndSave(id: string, description: string, hostel: string, category: string) {
  try {
    const [aiSuggestions, duplicateIds] = await Promise.all([
      analyzeComplaint(id, description, hostel, category),
      findPotentialDuplicates(description, hostel, id),
    ]);
    await Complaint.findByIdAndUpdate(id, { 'aiSuggestions': { ...aiSuggestions, duplicateIds } });
  } catch {
    // AI failure is non-critical — complaint is already saved
  }
}

export async function updateComplaint(
  id: string,
  data: { status?: string; priority?: string; resolutionNotes?: string },
  adminId: string,
  adminRole?: string,
  adminHostel?: string
) {
  const complaint = await Complaint.findById(id);
  if (!complaint) throw new NotFoundError('Complaint not found');
  if (adminRole === 'hostel_admin' && adminHostel && complaint.hostel !== adminHostel) {
    throw new ForbiddenError();
  }

  if (data.status) complaint.status = data.status as typeof complaint.status;
  if (data.priority) {
    complaint.priority = data.priority as typeof complaint.priority;
    // Set SLA deadline when priority is first assigned (or reassigned)
    if (!complaint.slaDeadline) {
      const deadline = computeSlaDeadline(data.priority);
      if (deadline) complaint.slaDeadline = deadline;
    }
  }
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

export async function getComplaintStats(userId?: string, userRole?: string, userHostel?: string) {
  const match: Record<string, unknown> = {};
  if (userRole === 'student' && userId) match.studentId = userId;
  if (userRole === 'hostel_admin' && userHostel) match.hostel = userHostel;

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
