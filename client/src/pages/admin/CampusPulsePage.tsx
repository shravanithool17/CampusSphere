import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { TrendingUp, Clock, AlertTriangle, CheckCircle } from 'lucide-react';
import { getCampusPulse } from '../../services/analyticsService';
import type { CampusPulse } from '../../types';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const STATUS_COLORS: Record<string, string> = {
  Submitted: '#6b7280',
  'Under Review': '#f59e0b',
  'In Progress': '#3b82f6',
  Resolved: '#10b981',
};

const CATEGORY_COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6'];

function StatCard({
  icon,
  label,
  value,
  sub,
  color = 'blue',
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  color?: string;
}) {
  const bg: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-700',
    green: 'bg-green-50 text-green-700',
    amber: 'bg-amber-50 text-amber-700',
    red: 'bg-red-50 text-red-700',
  };
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${bg[color]}`}>
          {icon}
        </div>
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="mt-0.5 text-2xl font-bold text-gray-900">{value}</p>
          {sub && <p className="mt-0.5 text-xs text-gray-400">{sub}</p>}
        </div>
      </div>
    </div>
  );
}

export default function CampusPulsePage() {
  const [pulse, setPulse] = useState<CampusPulse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    getCampusPulse()
      .then(setPulse)
      .catch(() => setError('Failed to load analytics data.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  if (error || !pulse) {
    return (
      <div className="rounded-lg bg-red-50 px-4 py-6 text-center text-sm text-red-700">
        {error || 'No data available.'}
      </div>
    );
  }

  const { summary, byStatus, byCategory, byHostel, hotspots, repeatLocations } = pulse;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Campus Pulse</h1>
        <p className="mt-1 text-sm text-gray-500">Real-time analytics from your complaint data.</p>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<TrendingUp size={20} />}
          label="Pending Complaints"
          value={summary.totalPending}
          color="blue"
        />
        <StatCard
          icon={<CheckCircle size={20} />}
          label="Resolved"
          value={summary.resolved}
          color="green"
        />
        <StatCard
          icon={<AlertTriangle size={20} />}
          label="Overdue"
          value={summary.overdue}
          sub="Past SLA deadline"
          color={summary.overdue > 0 ? 'red' : 'amber'}
        />
        <StatCard
          icon={<Clock size={20} />}
          label="Avg Resolution"
          value={summary.avgResolutionHours != null ? `${summary.avgResolutionHours}h` : '—'}
          sub="Hours to resolve"
          color="amber"
        />
      </div>

      {/* Charts row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Status pie */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-gray-700">Complaints by Status</h2>
          {byStatus.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-400">No data</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={byStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                  {byStatus.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name] ?? '#6b7280'} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => [v, 'Complaints']} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Category bar */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-gray-700">Complaints by Category</h2>
          {byCategory.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-400">No data</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={byCategory} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" name="Complaints" radius={[4, 4, 0, 0]}>
                  {byCategory.map((_entry, i) => (
                    <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Hostel breakdown */}
      {byHostel.length > 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-gray-700">Complaints by Hostel</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byHostel} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="hostel" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="resolved" name="Resolved" fill="#10b981" radius={[4, 4, 0, 0]} stackId="a" />
              <Bar dataKey="pending" name="Pending" fill="#3b82f6" radius={[4, 4, 0, 0]} stackId="a" />
              <Legend />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Hotspots */}
      {hotspots.length > 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="mb-1 text-sm font-semibold text-gray-700">Top Complaint Hotspots</h2>
          <p className="mb-4 text-xs text-gray-400">Locations with the most complaints</p>
          <div className="space-y-2">
            {hotspots.map((h, i) => (
              <div key={String(h._id)} className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-2.5">
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{h.name ?? 'Unknown Location'}</p>
                    {h.hostel && <p className="text-xs text-gray-500">{h.hostel}</p>}
                  </div>
                </div>
                <span className="text-sm font-semibold text-gray-700">
                  {h.count} complaint{h.count !== 1 ? 's' : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Repeat issues */}
      {repeatLocations.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="mb-1 text-sm font-semibold text-amber-800">
            Recurring Issues (last 30 days)
          </h2>
          <p className="mb-4 text-xs text-amber-600">
            Locations with 3+ complaints — may need systemic attention
          </p>
          <div className="space-y-2">
            {repeatLocations.map((r) => (
              <div
                key={String(r._id)}
                className="flex items-center justify-between rounded-lg border border-amber-200 bg-white px-4 py-2.5"
              >
                <div>
                  <p className="text-sm font-medium text-gray-800">{r.name ?? 'Unknown'}</p>
                  {r.hostel && <p className="text-xs text-gray-500">{r.hostel}</p>}
                </div>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                  {r.count} complaints
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
