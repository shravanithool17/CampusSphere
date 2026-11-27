import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, FileText, Search } from 'lucide-react';
import { getComplaints } from '../../services/complaintService';
import type { Complaint, ComplaintStatus } from '../../types';

const statusConfig: Record<ComplaintStatus, { badge: string; dot: string }> = {
  Submitted:      { badge: 'bg-gray-100 text-gray-700',    dot: 'bg-gray-400' },
  'Under Review': { badge: 'bg-amber-100 text-amber-700',  dot: 'bg-amber-500' },
  'In Progress':  { badge: 'bg-blue-100 text-blue-700',    dot: 'bg-blue-500' },
  Resolved:       { badge: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
};

const priorityConfig: Record<string, string> = {
  Low:    'bg-gray-100 text-gray-600',
  Medium: 'bg-amber-100 text-amber-700',
  High:   'bg-red-100 text-red-700',
};

const categoryColors: Record<string, string> = {
  Plumbing:    'bg-blue-50 text-blue-700',
  Electricity: 'bg-yellow-50 text-yellow-700',
  Furniture:   'bg-orange-50 text-orange-700',
  Cleanliness: 'bg-green-50 text-green-700',
  Other:       'bg-gray-50 text-gray-600',
};

function SkeletonRow() {
  return (
    <div className="animate-pulse rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 space-y-2">
          <div className="flex gap-2">
            <div className="h-5 w-20 rounded-full bg-gray-200" />
            <div className="h-5 w-16 rounded-full bg-gray-100" />
          </div>
          <div className="h-3.5 w-full rounded bg-gray-100" />
          <div className="h-3 w-24 rounded bg-gray-50" />
        </div>
        <div className="h-6 w-24 rounded-full bg-gray-200" />
      </div>
    </div>
  );
}

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | ''>('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => { setPage(1); }, [statusFilter, search]);

  useEffect(() => {
    setLoading(true);
    getComplaints({ status: statusFilter, page, limit: 10 })
      .then((res) => {
        setComplaints(res.data);
        setTotalPages(res.pagination.pages);
        setTotal(res.pagination.total);
      })
      .finally(() => setLoading(false));
  }, [statusFilter, page]);

  const statuses: ComplaintStatus[] = ['Submitted', 'Under Review', 'In Progress', 'Resolved'];

  const filtered = search
    ? complaints.filter(
        (c) =>
          c.category.toLowerCase().includes(search.toLowerCase()) ||
          c.description.toLowerCase().includes(search.toLowerCase()) ||
          c.hostel.toLowerCase().includes(search.toLowerCase()),
      )
    : complaints;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Complaints</h1>
          {!loading && <p className="mt-0.5 text-sm text-gray-500">{total} complaint{total !== 1 ? 's' : ''} total</p>}
        </div>
        <Link
          to="/complaints/new"
          className="flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
        >
          <Plus size={16} /> New Complaint
        </Link>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search by category, hostel, or description…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-4 text-sm shadow-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {/* Status filter chips */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setStatusFilter('')}
          className={`rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
            statusFilter === '' ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
          }`}
        >
          All
        </button>
        {statuses.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s === statusFilter ? '' : s)}
            className={`rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
              statusFilter === s
                ? `${statusConfig[s].badge} border-transparent`
                : `border-gray-200 text-gray-600 hover:bg-gray-50`
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 py-16 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
            <FileText size={24} className="text-gray-400" />
          </div>
          <p className="font-medium text-gray-600">
            {search || statusFilter ? 'No complaints match your filter' : 'No complaints filed yet'}
          </p>
          {search || statusFilter ? (
            <button
              onClick={() => { setSearch(''); setStatusFilter(''); }}
              className="mt-2 text-sm text-blue-600 hover:underline"
            >
              Clear filters
            </button>
          ) : (
            <Link
              to="/complaints/new"
              className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              File your first complaint
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((c) => {
            const sc = statusConfig[c.status];
            return (
              <div key={c._id} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${categoryColors[c.category] ?? 'bg-gray-100 text-gray-600'}`}>
                        {c.category}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${priorityConfig[c.priority] ?? ''}`}>
                        {c.priority} priority
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-gray-700 line-clamp-2 leading-relaxed">{c.description}</p>
                    <p className="mt-1.5 text-xs text-gray-400">
                      {c.hostel} · Room {c.roomNumber} · {new Date(c.submittedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <span className={`shrink-0 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${sc.badge}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${sc.dot}`} />
                    {c.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium disabled:opacity-40 hover:bg-gray-50"
          >
            Previous
          </button>
          <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium disabled:opacity-40 hover:bg-gray-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
