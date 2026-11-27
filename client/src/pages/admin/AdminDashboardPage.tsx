import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { FileText, CheckCircle, Clock, AlertCircle } from 'lucide-react';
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

const PRIORITY_COLORS: Record<string, string> = {
  Low: '#6b7280',
  Medium: '#f59e0b',
  High: '#ef4444',
};

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<ComplaintStats | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getComplaintStats(),
      getComplaints({ limit: 100 }),
    ])
      .then(([s, c]) => {
        setStats(s);
        setComplaints(c.data);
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

  const statusBarData = [
    { name: 'Submitted', value: stats?.submitted ?? 0 },
    { name: 'Under Review', value: stats?.underReview ?? 0 },
    { name: 'In Progress', value: stats?.inProgress ?? 0 },
    { name: 'Resolved', value: stats?.resolved ?? 0 },
  ];

  // Category breakdown from complaints data
  const categoryCount: Record<string, number> = {};
  complaints.forEach((c) => {
    categoryCount[c.category] = (categoryCount[c.category] ?? 0) + 1;
  });
  const categoryPieData = Object.entries(categoryCount).map(([name, value]) => ({ name, value }));

  // Priority breakdown
  const priorityCount: Record<string, number> = {};
  complaints.forEach((c) => {
    priorityCount[c.priority] = (priorityCount[c.priority] ?? 0) + 1;
  });
  const priorityPieData = Object.entries(priorityCount).map(([name, value]) => ({ name, value }));

  const PIE_COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6'];

  const roleLabel: Record<string, string> = {
    hostel_admin: 'Hostel Admin',
    college_admin: 'College Admin',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          {roleLabel[user?.role ?? ''] ?? ''}{user?.assignedHostel ? ` · ${user.assignedHostel}` : ''}
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total', value: stats?.total ?? 0, icon: <FileText size={20} className="text-blue-600" />, bg: 'bg-blue-50' },
          { label: 'Submitted', value: stats?.submitted ?? 0, icon: <AlertCircle size={20} className="text-gray-600" />, bg: 'bg-gray-50' },
          { label: 'In Progress', value: stats?.inProgress ?? 0, icon: <Clock size={20} className="text-yellow-600" />, bg: 'bg-yellow-50' },
          { label: 'Resolved', value: stats?.resolved ?? 0, icon: <CheckCircle size={20} className="text-green-600" />, bg: 'bg-green-50' },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className={`mb-3 inline-flex rounded-lg p-2 ${s.bg}`}>{s.icon}</div>
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
            <p className="mt-0.5 text-xs text-gray-500">{s.label} Complaints</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Status bar chart */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 font-semibold text-gray-900">Complaints by Status</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={statusBarData} barSize={36}>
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
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 font-semibold text-gray-900">Complaints by Category</h2>
          {categoryPieData.length === 0 ? (
            <div className="flex h-48 items-center justify-center text-sm text-gray-400">
              No data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={categoryPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  dataKey="value"
                >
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

        {/* Priority pie chart */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 font-semibold text-gray-900">Complaints by Priority</h2>
          {priorityPieData.length === 0 ? (
            <div className="flex h-48 items-center justify-center text-sm text-gray-400">
              No data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={priorityPieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  dataKey="value"
                >
                  {priorityPieData.map((entry) => (
                    <Cell key={entry.name} fill={PRIORITY_COLORS[entry.name] ?? '#6b7280'} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Quick links */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 font-semibold text-gray-900">Quick Actions</h2>
          <div className="space-y-2">
            <Link
              to="/admin/complaints"
              className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3 text-sm hover:border-blue-300 hover:bg-blue-50"
            >
              <span className="font-medium text-gray-700">Manage Complaints</span>
              <span className="text-xs text-blue-600">View all →</span>
            </Link>
            {user?.role === 'college_admin' && (
              <Link
                to="/admin/announcements/new"
                className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3 text-sm hover:border-blue-300 hover:bg-blue-50"
              >
                <span className="font-medium text-gray-700">Create Announcement</span>
                <span className="text-xs text-blue-600">Post now →</span>
              </Link>
            )}
            <Link
              to="/announcements"
              className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3 text-sm hover:border-blue-300 hover:bg-blue-50"
            >
              <span className="font-medium text-gray-700">View Announcements</span>
              <span className="text-xs text-blue-600">Browse →</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
