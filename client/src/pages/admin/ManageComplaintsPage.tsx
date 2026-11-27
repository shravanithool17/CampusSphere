import { useEffect, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import toast from 'react-hot-toast';
import { getComplaints, updateComplaint } from '../../services/complaintService';
import type { Complaint, ComplaintStatus, ComplaintPriority } from '../../types';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const statusColor: Record<ComplaintStatus, string> = {
  Submitted: 'bg-gray-100 text-gray-700',
  'Under Review': 'bg-yellow-100 text-yellow-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  Resolved: 'bg-green-100 text-green-700',
};

const STATUSES: ComplaintStatus[] = ['Submitted', 'Under Review', 'In Progress', 'Resolved'];
const PRIORITIES: ComplaintPriority[] = ['Low', 'Medium', 'High'];

export default function ManageComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | ''>('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => { setPage(1); }, [statusFilter]);

  useEffect(() => {
    setLoading(true);
    getComplaints({ status: statusFilter, page, limit: 15 })
      .then((res) => {
        setComplaints(res.data);
        setTotalPages(res.pagination.pages);
      })
      .finally(() => setLoading(false));
  }, [statusFilter, page]);

  const handleStatusChange = async (id: string, status: ComplaintStatus) => {
    setUpdating(id);
    try {
      const updated = await updateComplaint(id, { status });
      setComplaints((prev) => prev.map((c) => (c._id === id ? updated : c)));
      toast.success(`Status updated to "${status}"`);
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdating(null);
    }
  };

  const handlePriorityChange = async (id: string, priority: ComplaintPriority) => {
    setUpdating(id);
    try {
      const updated = await updateComplaint(id, { priority });
      setComplaints((prev) => prev.map((c) => (c._id === id ? updated : c)));
      toast.success(`Priority updated to "${priority}"`);
    } catch {
      toast.error('Failed to update priority');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Manage Complaints</h1>
      </div>

      <div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as ComplaintStatus | '')}
          className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <LoadingSpinner />
        </div>
      ) : complaints.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 py-16 text-center">
          <ClipboardList size={36} className="mb-3 text-gray-300" />
          <p className="text-gray-500">No complaints found.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50">
              <tr>
                {['Student', 'Category', 'Hostel / Room', 'Description', 'Status', 'Priority', 'Date'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {complaints.map((c) => (
                <tr key={c._id} className={`hover:bg-gray-50 ${updating === c._id ? 'opacity-60' : ''}`}>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900 whitespace-nowrap">{c.studentName}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{c.category}</td>
                  <td className="px-4 py-3 text-sm text-gray-500 whitespace-nowrap">{c.hostel} · {c.roomNumber}</td>
                  <td className="px-4 py-3 text-sm text-gray-500 max-w-xs">
                    <span className="line-clamp-2">{c.description}</span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={c.status}
                      disabled={updating === c._id}
                      onChange={(e) => void handleStatusChange(c._id, e.target.value as ComplaintStatus)}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium border-0 cursor-pointer outline-none ${statusColor[c.status]}`}
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={c.priority}
                      disabled={updating === c._id}
                      onChange={(e) => void handlePriorityChange(c._id, e.target.value as ComplaintPriority)}
                      className="rounded border border-gray-200 px-2 py-0.5 text-xs outline-none focus:border-blue-400"
                    >
                      {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                    {new Date(c.submittedAt).toLocaleDateString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm disabled:opacity-40 hover:bg-gray-50"
          >
            Previous
          </button>
          <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm disabled:opacity-40 hover:bg-gray-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
