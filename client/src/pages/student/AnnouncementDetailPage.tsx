import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye } from 'lucide-react';
import { getAnnouncementById } from '../../services/announcementService';
import type { Announcement } from '../../types';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AnnouncementDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    getAnnouncementById(id)
      .then(setAnnouncement)
      .catch(() => setError('Announcement not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !announcement) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
        {error || 'Announcement not found.'}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
      >
        <ArrowLeft size={16} /> Back
      </button>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
            {announcement.category}
          </span>
          {announcement.isImportant && (
            <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
              Important
            </span>
          )}
        </div>

        <h1 className="text-2xl font-bold text-gray-900">{announcement.title}</h1>

        <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-gray-500">
          <span>By {announcement.author.fullName}</span>
          <span>{new Date(announcement.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          <span className="flex items-center gap-1">
            <Eye size={14} /> {announcement.views} views
          </span>
        </div>

        <div className="mt-6 whitespace-pre-wrap text-gray-700 leading-relaxed">
          {announcement.content}
        </div>

        {announcement.tags.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {announcement.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-600"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {announcement.attachmentUrl && (
          <div className="mt-4">
            <a
              href={announcement.attachmentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-600 hover:underline"
            >
              View attachment
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
