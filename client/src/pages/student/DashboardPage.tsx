import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, CheckCircle, Clock, Megaphone, Plus } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getComplaintStats, getComplaints } from '../../services/complaintService';
import { getAnnouncements } from '../../services/announcementService';
import type { ComplaintStats, Complaint, Announcement } from '../../types';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const statusColor: Record<string, string> = {
  Submitted: 'bg-gray-100 text-gray-700',
  'Under Review': 'bg-yellow-100 text-yellow-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  Resolved: 'bg-green-100 text-green-700',
};

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<ComplaintStats | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getComplaintStats(),
      getComplaints({ limit: 5 }),
      getAnnouncements({ limit: 5 }),
    ])
      .then(([s, c, a]) => {
        setStats(s);
        setComplaints(c.data);
        setAnnouncements(a.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.fullName.split(' ')[0]}
        </h1>
        <p className="mt-1 text-sm text-gray-500">{user?.hostel ? `${user.hostel} · Room ${user.roomNumber}` : 'Student Dashboard'}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total Complaints', value: stats?.total ?? 0, icon: <FileText size={20} className="text-blue-600" />, bg: 'bg-blue-50' },
          { label: 'Resolved', value: stats?.resolved ?? 0, icon: <CheckCircle size={20} className="text-green-600" />, bg: 'bg-green-50' },
          { label: 'In Progress', value: stats?.inProgress ?? 0, icon: <Clock size={20} className="text-yellow-600" />, bg: 'bg-yellow-50' },
          { label: 'Submitted', value: stats?.submitted ?? 0, icon: <FileText size={20} className="text-gray-600" />, bg: 'bg-gray-50' },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className={`mb-3 inline-flex rounded-lg p-2 ${s.bg}`}>{s.icon}</div>
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
            <p className="mt-0.5 text-xs text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent announcements */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <h2 className="font-semibold text-gray-900">Recent Announcements</h2>
            <Link to="/announcements" className="text-xs text-blue-600 hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-gray-50">
            {announcements.length === 0 && (
              <p className="px-5 py-6 text-sm text-gray-400">No announcements yet.</p>
            )}
            {announcements.map((a) => (
              <Link key={a._id} to={`/announcements/${a._id}`} className="block px-5 py-3 hover:bg-gray-50">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-gray-900 line-clamp-1">{a.title}</p>
                  {a.isImportant && (
                    <span className="shrink-0 rounded bg-red-100 px-1.5 py-0.5 text-xs font-medium text-red-700">
                      Important
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-gray-400">
                  {a.category} · {new Date(a.publishedAt).toLocaleDateString()}
                </p>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent complaints */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <h2 className="font-semibold text-gray-900">My Complaints</h2>
            <Link to="/complaints/new" className="flex items-center gap-1 text-xs text-blue-600 hover:underline">
              <Plus size={12} /> New
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {complaints.length === 0 && (
              <p className="px-5 py-6 text-sm text-gray-400">No complaints filed yet.</p>
            )}
            {complaints.map((c) => (
              <div key={c._id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">{c.category}</p>
                  <p className="mt-0.5 text-xs text-gray-400">
                    {new Date(c.submittedAt).toLocaleDateString()}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColor[c.status] ?? ''}`}>
                  {c.status}
                </span>
              </div>
            ))}
          </div>
          {complaints.length > 0 && (
            <div className="border-t border-gray-100 px-5 py-3">
              <Link to="/complaints" className="text-xs text-blue-600 hover:underline">
                View all complaints
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
