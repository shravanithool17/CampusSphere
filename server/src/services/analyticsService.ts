import { Complaint } from '../models/Complaint';
import { CampusLocation } from '../models/CampusLocation';

export async function getCampusPulse(userRole: string, userHostel?: string) {
  const baseMatch: Record<string, unknown> = {};
  if (userRole === 'hostel_admin' && userHostel) baseMatch.hostel = userHostel;

  const now = new Date();

  const [
    byStatus,
    byCategory,
    byHostel,
    resolutionTime,
    overdueCount,
    byLocation,
    repeatLocations,
  ] = await Promise.all([
    // Complaints by status
    Complaint.aggregate([
      { $match: baseMatch },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),

    // Complaints by category
    Complaint.aggregate([
      { $match: baseMatch },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),

    // Complaints by hostel (college_admin only — hostel_admin sees one hostel)
    Complaint.aggregate([
      { $match: baseMatch },
      { $group: { _id: '$hostel', count: { $sum: 1 }, resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),

    // Average resolution time in hours
    Complaint.aggregate([
      { $match: { ...baseMatch, status: 'Resolved', resolvedAt: { $exists: true } } },
      {
        $group: {
          _id: null,
          avgHours: {
            $avg: {
              $divide: [{ $subtract: ['$resolvedAt', '$submittedAt'] }, 3600000],
            },
          },
        },
      },
    ]),

    // Overdue count (slaDeadline past, not resolved)
    Complaint.countDocuments({
      ...baseMatch,
      slaDeadline: { $lt: now },
      status: { $ne: 'Resolved' },
    }),

    // Top complaint locations by locationId
    Complaint.aggregate([
      { $match: { ...baseMatch, locationId: { $exists: true } } },
      { $group: { _id: '$locationId', count: { $sum: 1 }, locationCode: { $first: '$locationCode' } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'campuslocations',
          localField: '_id',
          foreignField: '_id',
          as: 'location',
        },
      },
      { $unwind: { path: '$location', preserveNullAndEmptyArrays: true } },
      { $project: { count: 1, locationCode: 1, name: '$location.name', hostel: '$location.hostel' } },
    ]),

    // Repeat complaints: locations with 3+ complaints in last 30 days
    Complaint.aggregate([
      {
        $match: {
          ...baseMatch,
          locationId: { $exists: true },
          submittedAt: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) },
        },
      },
      { $group: { _id: '$locationId', count: { $sum: 1 }, locationCode: { $first: '$locationCode' } } },
      { $match: { count: { $gte: 3 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'campuslocations',
          localField: '_id',
          foreignField: '_id',
          as: 'location',
        },
      },
      { $unwind: { path: '$location', preserveNullAndEmptyArrays: true } },
      { $project: { count: 1, name: '$location.name', hostel: '$location.hostel' } },
    ]),
  ]);

  // Pending = everything not resolved
  const statusMap = Object.fromEntries(byStatus.map((s: { _id: string; count: number }) => [s._id, s.count]));
  const totalPending =
    (statusMap['Submitted'] ?? 0) +
    (statusMap['Under Review'] ?? 0) +
    (statusMap['In Progress'] ?? 0);

  return {
    summary: {
      totalPending,
      resolved: statusMap['Resolved'] ?? 0,
      overdue: overdueCount,
      avgResolutionHours: resolutionTime[0]?.avgHours ? Math.round(resolutionTime[0].avgHours * 10) / 10 : null,
    },
    byStatus: byStatus.map((s: { _id: string; count: number }) => ({ name: s._id, value: s.count })),
    byCategory: byCategory.map((c: { _id: string; count: number }) => ({ name: c._id, value: c.count })),
    byHostel: byHostel.map((h: { _id: string; count: number; resolved: number }) => ({
      hostel: h._id,
      total: h.count,
      resolved: h.resolved,
      pending: h.count - h.resolved,
    })),
    hotspots: byLocation,
    repeatLocations,
  };
}
