import { useEffect, useState, type FormEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, QrCode, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getLocationByCode } from '../../services/locationService';
import { createComplaint } from '../../services/complaintService';
import type { ComplaintCategory } from '../../types';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const CATEGORIES: ComplaintCategory[] = ['Plumbing', 'Electricity', 'Furniture', 'Cleanliness', 'Other'];

interface LocationInfo {
  locationCode: string;
  name: string;
  hostel: string;
  building?: string;
  floor?: string;
  facilityType: string;
}

export default function ReportPage() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [location, setLocation] = useState<LocationInfo | null>(null);
  const [locationError, setLocationError] = useState('');
  const [locationLoading, setLocationLoading] = useState(true);

  const [form, setForm] = useState({
    category: '' as ComplaintCategory | '',
    roomNumber: user?.roomNumber ?? '',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!code) {
      setLocationError('Invalid QR code.');
      setLocationLoading(false);
      return;
    }
    getLocationByCode(code)
      .then((loc) => setLocation(loc))
      .catch(() => setLocationError('Location not found. This QR code may be invalid or expired.'))
      .finally(() => setLocationLoading(false));
  }, [code]);

  const set = (key: string, val: string) => setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/report/${code}` } });
      return;
    }

    if (!form.category) { setError('Please select a category.'); return; }
    if (!location) return;

    setSubmitting(true);
    setError('');
    try {
      await createComplaint({
        category: form.category,
        hostel: location.hostel,
        roomNumber: form.roomNumber || 'N/A',
        description: form.description,
        locationCode: location.locationCode,
      });
      setSubmitted(true);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? ((err as { response?: { data?: { message?: string; error?: string } } }).response?.data?.message ??
            (err as { response?: { data?: { error?: string } } }).response?.data?.error ??
            err.message)
          : 'Failed to submit complaint.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (locationLoading) return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <LoadingSpinner />
    </div>
  );

  if (locationError) return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="max-w-sm w-full text-center rounded-xl border border-red-200 bg-white p-8 shadow-sm">
        <AlertCircle size={48} className="mx-auto mb-4 text-red-400" />
        <h2 className="text-lg font-semibold text-gray-900">Invalid QR Code</h2>
        <p className="mt-2 text-sm text-gray-500">{locationError}</p>
        <button
          onClick={() => navigate('/')}
          className="mt-6 w-full rounded-lg bg-blue-600 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Go Home
        </button>
      </div>
    </div>
  );

  if (submitted) return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="max-w-sm w-full text-center rounded-xl border border-green-200 bg-white p-8 shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
          <span className="text-2xl">✓</span>
        </div>
        <h2 className="text-lg font-semibold text-gray-900">Complaint Submitted</h2>
        <p className="mt-2 text-sm text-gray-500">
          Your complaint for <strong>{location?.name}</strong> has been received. We'll look into it
          shortly.
        </p>
        <div className="mt-6 flex gap-3">
          <button
            onClick={() => navigate('/complaints')}
            className="flex-1 rounded-lg bg-blue-600 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            My Complaints
          </button>
          <button
            onClick={() => { setSubmitted(false); setForm({ category: '', roomNumber: user?.roomNumber ?? '', description: '' }); }}
            className="flex-1 rounded-lg border border-gray-300 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            Report Another
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="mx-auto max-w-lg">
        {/* Location banner */}
        <div className="mb-6 rounded-xl bg-blue-900 p-5 text-white shadow">
          <div className="flex items-start gap-3">
            <QrCode size={28} className="mt-0.5 shrink-0 text-blue-300" />
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-blue-300">
                Reporting issue at
              </p>
              <h1 className="mt-0.5 text-xl font-bold">{location?.name}</h1>
              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-blue-200">
                <span className="flex items-center gap-1">
                  <MapPin size={11} />
                  {location?.hostel}
                </span>
                {location?.building && <span>{location.building}</span>}
                {location?.floor && <span>{location.floor}</span>}
                <span className="rounded bg-blue-800 px-1.5 py-0.5">{location?.facilityType}</span>
              </div>
            </div>
          </div>
        </div>

        {!isAuthenticated && (
          <div className="mb-4 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
            You need to be logged in to submit a complaint.{' '}
            <button
              onClick={() => navigate('/login', { state: { from: `/report/${code}` } })}
              className="font-semibold underline hover:text-amber-900"
            >
              Sign in
            </button>
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        )}

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm space-y-5"
        >
          <h2 className="font-semibold text-gray-900">Report an Issue</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Category *</label>
              <select
                required
                value={form.category}
                onChange={(e) => set('category', e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              >
                <option value="">Select category</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Room / Location
              </label>
              <input
                value={form.roomNumber}
                onChange={(e) => set('roomNumber', e.target.value)}
                placeholder="e.g. 204 or Near Entrance"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Description *
            </label>
            <textarea
              required
              rows={4}
              maxLength={1000}
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              placeholder="Describe the issue in detail…"
              className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            />
            <p className="mt-1 text-right text-xs text-gray-400">
              {form.description.length}/1000
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? 'Submitting…' : isAuthenticated ? 'Submit Complaint' : 'Sign in & Submit'}
          </button>
        </form>
      </div>
    </div>
  );
}
