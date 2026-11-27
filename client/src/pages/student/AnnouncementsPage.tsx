import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Megaphone, AlertCircle, ChevronRight } from 'lucide-react';
import { getAnnouncements } from '../../services/announcementService';
import type { Announcement, AnnouncementCategory } from '../../types';

const CATEGORIES: AnnouncementCategory[] = ['Academic', 'Hostel', 'General', 'Exam', 'Events'];

const categoryStyles: Record<AnnouncementCategory, { badge: string; border: string; chip: string; chipActive: string }> = {
  Academic: { badge: 'bg-purple-100 text-purple-700', border: 'border-l-purple-500', chip: 'border-purple-200 text-purple-700 hover:bg-purple-50', chipActive: 'bg-purple-600 text-white border-purple-600' },
  Hostel:   { badge: 'bg-blue-100 text-blue-700',     border: 'border-l-blue-500',   chip: 'border-blue-200 text-blue-700 hover:bg-blue-50',     chipActive: 'bg-blue-600 text-white border-blue-600' },
  General:  { badge: 'bg-gray-100 text-gray-700',     border: 'border-l-gray-400',   chip: 'border-gray-200 text-gray-700 hover:bg-gray-50',     chipActive: 'bg-gray-700 text-white border-gray-700' },
  Exam:     { badge: 'bg-red-100 text-red-700',       border: 'border-l-red-500',    chip: 'border-red-200 text-red-700 hover:bg-red-50',       chipActive: 'bg-red-600 text-white border-red-600' },
  Events:   { badge: 'bg-green-100 text-green-700',   border: 'border-l-green-500',  chip: 'border-green-200 text-green-700 hover:bg-green-50', chipActive: 'bg-green-600 text-white border-green-600' },
};

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 space-y-2">
          <div className="h-4 w-3/4 rounded bg-gray-200" />
          <div className="h-3 w-full rounded bg-gray-100" />
          <div className="h-3 w-2/3 rounded bg-gray-100" />
        </div>
        <div className="h-5 w-16 rounded-full bg-gray-200" />
      </div>
      <div className="mt-3 h-3 w-28 rounded bg-gray-100" />
    </div>
  );
}

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<AnnouncementCategory | ''>('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => { setPage(1); }, [search, category]);

  useEffect(() => {
    setLoading(true);
    getAnnouncements({ search, category, page, limit: 10 })
      .then((res) => {
        setAnnouncements(res.data);
        setTotalPages(res.pagination.pages);
        setTotal(res.pagination.total);
      })
      .finally(() => setLoading(false));
  }, [search, category, page]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Announcements</h1>
        {!loading && (
          <p className="mt-0.5 text-sm text-gray-500">{total} announcement{total !== 1 ? 's' : ''}</p>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search announcements…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-4 text-sm shadow-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {/* Category filter chips */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setCategory('')}
          className={`rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
            category === ''
              ? 'bg-blue-600 text-white border-blue-600'
              : 'border-gray-200 text-gray-600 hover:bg-gray-50'
          }`}
        >
          All
        </button>
        {CATEGORIES.map((c) => {
          const styles = categoryStyles[c];
          return (
            <button
              key={c}
              onClick={() => setCategory(c === category ? '' : c)}
              className={`rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                category === c ? styles.chipActive : styles.chip
              }`}
            >
              {c}
            </button>
          );
        })}
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : announcements.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 py-16 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
            <Megaphone size={24} className="text-gray-400" />
          </div>
          <p className="font-medium text-gray-600">No announcements found</p>
          {(search || category) && (
            <button
              onClick={() => { setSearch(''); setCategory(''); }}
              className="mt-2 text-sm text-blue-600 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {announcements.map((a) => {
            const styles = categoryStyles[a.category];
            return (
              <Link
                key={a._id}
                to={`/announcements/${a._id}`}
                className={`block rounded-xl border border-gray-100 border-l-4 ${styles.border} bg-white p-5 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-gray-900 leading-snug">{a.title}</h3>
                      {a.isImportant && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-600">
                          <AlertCircle size={11} /> Important
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm text-gray-500 line-clamp-2 leading-relaxed">{a.content}</p>
                  </div>
                  <div className="shrink-0 flex flex-col items-end gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${styles.badge}`}>
                      {a.category}
                    </span>
                    <ChevronRight size={15} className="text-gray-300" />
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <p className="text-xs text-gray-400">
                    {a.author?.fullName} · {new Date(a.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                  {a.tags && a.tags.length > 0 && (
                    <div className="flex gap-1">
                      {a.tags.slice(0, 2).map((tag) => (
                        <span key={tag} className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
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
