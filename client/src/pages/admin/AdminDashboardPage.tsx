import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, ResponsiveContainer, Legend,
} from 'recharts';
import {
  FileText, CheckCircle, Clock, AlertCircle, ChevronRight, Megaphone, MapPin, BarChart2,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getComplaintStats, getComplaints } from '../../services/complaintService';
import type { ComplaintStats, Complaint } from '../../types';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const STATUS_COLORS: Record<string, string> = {
  Submitted: '#6b7280',
  'Under Review': '#f59e0b',
  'In Progress': '#3b82f6',
  Resolved: '#10b981',
};

const STATUS_BADGE: Record<string, string> = {
  Submitted: 'bg-gray-100 text-gray-700',
  'Under Review': 'bg-amber-100 text-amber-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  Resolved: 'bg-emerald-100 text-emerald-700',
};

const PRIORITY_BADGE: Record<string, string> = {
  Low: 'bg-gray-100 text-gray-600',
  Medium: 'bg-amber-100 text-amber-700',
  High: 'bg-red-100 text-red-700',
};

const PIE_COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6'];

function SkeletonStat() {
  return (
    <div className="animate-pulse rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="mb-3 h-8 w-8 rounded-lg bg-gray-200" />
      <div className="h-7 w-14 rounded bg-gray-200" />
      <div className="mt-1.5 h-3.5 w-28 rounded bg-gray-100" />
    </div>
  );
}

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<ComplaintStats | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getComplaintStats(), getComplaints({ limit: 100 })])
      .then(([s, c]) => {
        setStats(s);
        setComplaints(c.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const roleLabel: Record<string, string> = {
    hostel_admin: 'Hostel Admin',
    college_admin: 'College Admin',
  };

  const statCards = [
    { label: 'Total Complaints', value: stats?.total ?? 0, icon: <FileText size={20} />, bg: 'bg-blue-50', text: 'text-blue-600' },
    { label: 'Pending Review', value: stats?.submitted ?? 0, icon: <AlertCircle size={20} />, bg: 'bg-gray-50', text: 'text-gray-600' },
    { label: 'In Progress', value: (stats?.underReview ?? 0) + (stats?.inProgress ?? 0), icon: <Clock size={20} />, bg: 'bg-amber-50', text: 'text-amber-600' },
    { label: 'Resolved', value: stats?.resolved ?? 0, icon: <CheckCircle size={20} />, bg: 'bg-emerald-50', text: 'text-emerald-600' },
  ];

  const statusBarData = [
    { name: 'Submitted', value: stats?.submitted ?? 0 },
    { name: 'Under Review', value: stats?.underReview ?? 0 },
    { name: 'In Progress', value: stats?.inProgress ?? 0 },
    { name: 'Resolved', value: stats?.resolved ?? 0 },
  ];

  const categoryCount: Record<string, number> = {};
  complaints.forEach((c) => { categoryCount[c.category] = (categoryCount[c.category] ?? 0) + 1; });
  const categoryPieData = Object.entries(categoryCount).map(([name, value]) => ({ name, value }));

  const recentComplaints = [...complaints]
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
    .slice(0, 8);

  const resolutionRate = stats?.total
    ? Math.round(((stats.resolved ?? 0) / stats.total) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="mt-0.5 text-sm text-gray-500">
            {roleLabel[user?.role ?? '']}
            {user?.assignedHostel ? ` · ${user.assignedHostel} Hostel` : ''}
          </p>
        </div>
        {!loading && stats?.total !== undefined && (
          <div className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700">
            <CheckCircle size={15} />
            {resolutionRate}% resolution rate
          </div>
        )}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <SkeletonStat key={i} />)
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

      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Status bar chart */}
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
              <h2 className="mb-4 font-semibold text-gray-900">Complaints by Status</h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={statusBarData} barSize={32}>
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {statusBarData.map((entry) => (
                      <Cell key={entry.name} fill={STATUS_COLORS[entry.name] ?? '#6b7280'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Category pie chart */}
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
              <h2 className="mb-4 font-semibold text-gray-900">Complaints by Category</h2>
              {categoryPieData.length === 0 ? (
                <div className="flex h-48 items-center justify-center text-sm text-gray-400">No data yet</div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={categoryPieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                      {categoryPieData.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Recent complaints table */}
          <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <h2 className="font-semibold text-gray-900">Recent Complaints</h2>
              <Link to="/admin/complaints" className="flex items-center gap-0.5 text-xs font-medium text-blue-600 hover:underline">
                Manage all <ChevronRight size={14} />
              </Link>
            </div>
            {recentComplaints.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-sm text-gray-400">
                <FileText size={32} className="mb-2 text-gray-200" />
                No complaints yet
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      {['Student', 'Category', 'Hostel', 'Priority', 'Status', 'Date'].map((h) => (
                        <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {recentComplaints.map((c) => (
                      <tr key={c._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{c.studentName}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{c.category}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">{c.hostel} · {c.roomNumber}</td>
                        <td className="px-4 py-3">
                          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${PRIORITY_BADGE[c.priority] ?? ''}`}>
                            {c.priority}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[c.status] ?? ''}`}>
                            {c.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-400">
                          {new Date(c.submittedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Quick actions */}
          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">Quick Actions</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <Link to="/admin/complaints" className="flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700 hover:bg-blue-100 transition-colors">
                <div className="flex items-center gap-2"><FileText size={16} /> Manage Complaints</div>
                <ChevronRight size={16} />
              </Link>
              {user?.role === 'college_admin' && (
                <Link to="/admin/announcements/new" className="flex items-center justify-between rounded-xl border border-purple-100 bg-purple-50 px-4 py-3 text-sm font-medium text-purple-700 hover:bg-purple-100 transition-colors">
                  <div className="flex items-center gap-2"><Megaphone size={16} /> Post Announcement</div>
                  <ChevronRight size={16} />
                </Link>
              )}
              <Link to="/admin/locations" className="flex items-center justify-between rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm font-medium text-green-700 hover:bg-green-100 transition-colors">
                <div className="flex items-center gap-2"><MapPin size={16} /> Campus Locations</div>
                <ChevronRight size={16} />
              </Link>
              <Link to="/admin/pulse" className="flex items-center justify-between rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700 hover:bg-amber-100 transition-colors">
                <div className="flex items-center gap-2"><BarChart2 size={16} /> Campus Pulse</div>
                <ChevronRight size={16} />
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
