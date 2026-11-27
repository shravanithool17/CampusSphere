import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText, CheckCircle, Clock, AlertCircle, Plus, ChevronRight,
  Megaphone, TrendingUp, Bell,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getComplaintStats, getComplaints } from '../../services/complaintService';
import { getAnnouncements } from '../../services/announcementService';
import type { ComplaintStats, Complaint, Announcement } from '../../types';

const statusColor: Record<string, string> = {
  Submitted: 'bg-gray-100 text-gray-700',
  'Under Review': 'bg-amber-100 text-amber-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  Resolved: 'bg-emerald-100 text-emerald-700',
};

const categoryColors: Record<string, string> = {
  Academic: 'bg-purple-100 text-purple-700',
  Hostel: 'bg-blue-100 text-blue-700',
  General: 'bg-gray-100 text-gray-700',
  Exam: 'bg-red-100 text-red-700',
  Events: 'bg-green-100 text-green-700',
};

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="mb-3 h-8 w-8 rounded-lg bg-gray-200" />
      <div className="h-7 w-16 rounded bg-gray-200" />
      <div className="mt-1.5 h-3.5 w-24 rounded bg-gray-100" />
    </div>
  );
}

function SkeletonRow() {
  return (
    <div className="animate-pulse flex items-center gap-3 px-5 py-3.5">
      <div className="h-4 flex-1 rounded bg-gray-100" />
      <div className="h-5 w-20 rounded-full bg-gray-100" />
      <div className="h-3.5 w-16 rounded bg-gray-100" />
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<ComplaintStats | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getComplaintStats(),
      getComplaints({ limit: 5 }),
      getAnnouncements({ limit: 4 }),
    ])
      .then(([s, c, a]) => {
        setStats(s);
        setComplaints(c.data);
        setAnnouncements(a.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const firstName = user?.fullName?.split(' ')[0] ?? 'Student';

  const statCards = [
    {
      label: 'Total Filed',
      value: stats?.total ?? 0,
      icon: <FileText size={20} />,
      gradient: 'from-blue-500 to-blue-600',
      bg: 'bg-blue-50',
      text: 'text-blue-600',
    },
    {
      label: 'Submitted',
      value: stats?.submitted ?? 0,
      icon: <AlertCircle size={20} />,
      gradient: 'from-gray-500 to-gray-600',
      bg: 'bg-gray-50',
      text: 'text-gray-600',
    },
    {
      label: 'In Progress',
      value: (stats?.underReview ?? 0) + (stats?.inProgress ?? 0),
      icon: <Clock size={20} />,
      gradient: 'from-amber-500 to-amber-600',
      bg: 'bg-amber-50',
      text: 'text-amber-600',
    },
    {
      label: 'Resolved',
      value: stats?.resolved ?? 0,
      icon: <CheckCircle size={20} />,
      gradient: 'from-emerald-500 to-emerald-600',
      bg: 'bg-emerald-50',
      text: 'text-emerald-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-5 text-white shadow-lg">
        <div className="relative z-10">
          <p className="text-sm font-medium text-blue-200">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          <h1 className="mt-0.5 text-2xl font-bold">Welcome back, {firstName}!</h1>
          <p className="mt-1 text-sm text-blue-100">
            {user?.hostel ? `${user.hostel} · Room ${user.roomNumber}` : user?.department ?? ''}
          </p>
        </div>
        <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-white/10" />
        <div className="absolute -right-2 bottom-0 h-20 w-20 rounded-full bg-white/5" />
        <div className="absolute right-16 top-4 h-10 w-10 rounded-full bg-white/10" />
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
          : statCards.map((s) => (
              <div key={s.label} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
                <div className={`mb-3 inline-flex rounded-lg p-2 ${s.bg}`}>
                  <span className={s.text}>{s.icon}</span>
                </div>
                <p className="text-2xl font-bold text-gray-900">{s.value}</p>
                <p className="mt-0.5 text-xs font-medium text-gray-500">{s.label}</p>
              </div>
            ))}
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Link
            to="/complaints/new"
            className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700 hover:bg-blue-100 transition-colors"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Plus size={16} />
            </div>
            File a New Complaint
          </Link>
          <Link
            to="/announcements"
            className="flex items-center gap-3 rounded-xl border border-purple-200 bg-purple-50 px-4 py-3 text-sm font-medium text-purple-700 hover:bg-purple-100 transition-colors"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-600 text-white">
              <Megaphone size={16} />
            </div>
            Browse Announcements
          </Link>
          <Link
            to="/complaints"
            className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-600 text-white">
              <TrendingUp size={16} />
            </div>
            Track My Complaints
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent announcements */}
        <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <div className="flex items-center gap-2">
              <Bell size={16} className="text-purple-600" />
              <h2 className="font-semibold text-gray-900">Recent Announcements</h2>
            </div>
            <Link to="/announcements" className="flex items-center gap-0.5 text-xs font-medium text-blue-600 hover:underline">
              View all <ChevronRight size={14} />
            </Link>
          </div>
          {loading ? (
            <div className="divide-y divide-gray-50">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="animate-pulse px-5 py-3.5">
                  <div className="flex items-start gap-2">
                    <div className="mt-0.5 h-4 flex-1 rounded bg-gray-100" />
                    <div className="h-5 w-16 rounded-full bg-gray-100" />
                  </div>
                  <div className="mt-1.5 h-3 w-32 rounded bg-gray-50" />
                </div>
              ))}
            </div>
          ) : announcements.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Megaphone size={32} className="mb-2 text-gray-200" />
              <p className="text-sm text-gray-400">No announcements yet</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-50">
              {announcements.map((a) => (
                <li key={a._id}>
                  <Link to={`/announcements/${a._id}`} className="block px-5 py-3.5 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <span className="line-clamp-1 text-sm font-medium text-gray-900">
                        {a.isImportant && <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-red-500 align-middle" />}
                        {a.title}
                      </span>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${categoryColors[a.category] ?? 'bg-gray-100 text-gray-600'}`}>
                        {a.category}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-gray-400">
                      {new Date(a.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* My recent complaints */}
        <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <div className="flex items-center gap-2">
              <FileText size={16} className="text-blue-600" />
              <h2 className="font-semibold text-gray-900">My Complaints</h2>
            </div>
            <Link to="/complaints" className="flex items-center gap-0.5 text-xs font-medium text-blue-600 hover:underline">
              View all <ChevronRight size={14} />
            </Link>
          </div>
          {loading ? (
            <div className="divide-y divide-gray-50">
              {Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} />)}
            </div>
          ) : complaints.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileText size={32} className="mb-2 text-gray-200" />
              <p className="text-sm text-gray-400">No complaints filed yet</p>
              <Link
                to="/complaints/new"
                className="mt-3 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                File your first complaint
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-gray-50">
              {complaints.map((c) => (
                <li key={c._id} className="px-5 py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium text-gray-900">{c.category}</span>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColor[c.status]}`}>
                      {c.status}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-gray-400 truncate">{c.description}</p>
                  <p className="mt-0.5 text-xs text-gray-300">
                    {new Date(c.submittedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
