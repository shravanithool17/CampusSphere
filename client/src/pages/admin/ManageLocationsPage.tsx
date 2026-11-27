import { useEffect, useState, type FormEvent } from 'react';
import { MapPin, QrCode, Plus, X, Download, ToggleLeft, ToggleRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  getLocations,
  createLocation,
  updateLocation,
  downloadQr,
  type CreateLocationData,
} from '../../services/locationService';
import type { CampusLocation, FacilityType } from '../../types';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const FACILITY_TYPES: FacilityType[] = [
  'Washroom', 'Common Room', 'Corridor', 'Laundry', 'Parking',
  'Gym', 'Cafeteria', 'Library', 'Lab', 'Classroom', 'Other',
];

const EMPTY_FORM: CreateLocationData = {
  name: '',
  hostel: '',
  building: '',
  floor: '',
  facilityType: 'Other',
  description: '',
};

export default function ManageLocationsPage() {
  const { user } = useAuth();
  const [locations, setLocations] = useState<CampusLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CreateLocationData>({
    ...EMPTY_FORM,
    hostel: user?.assignedHostel ?? '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState<string | null>(null);
  const [toggling, setToggling] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    getLocations()
      .then(setLocations)
      .catch(() => setError('Failed to load locations.'))
      .finally(() => setLoading(false));
  }, []);

  const set = (key: keyof CreateLocationData, val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.hostel.trim()) {
      setError('Name and hostel are required.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const loc = await createLocation({
        name: form.name.trim(),
        hostel: form.hostel.trim(),
        building: form.building?.trim() || undefined,
        floor: form.floor?.trim() || undefined,
        facilityType: form.facilityType,
        description: form.description?.trim() || undefined,
      });
      setLocations((prev) => [loc, ...prev]);
      setShowForm(false);
      setForm({ ...EMPTY_FORM, hostel: user?.assignedHostel ?? '' });
    } catch {
      setError('Failed to create location.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (loc: CampusLocation) => {
    setToggling(loc._id);
    try {
      const updated = await updateLocation(loc._id, { isActive: !loc.isActive });
      setLocations((prev) => prev.map((l) => (l._id === loc._id ? updated : l)));
    } catch {
      // silent
    } finally {
      setToggling(null);
    }
  };

  const handleDownloadQr = async (loc: CampusLocation) => {
    setDownloading(loc._id);
    try {
      await downloadQr(loc._id, loc.name);
    } catch {
      setError('Failed to download QR code.');
    } finally {
      setDownloading(null);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Campus Locations</h1>
          <p className="mt-1 text-sm text-gray-500">
            Register facilities with QR codes for in-place complaint reporting.
          </p>
        </div>
        {user?.role === 'college_admin' && (
          <button
            onClick={() => setShowForm((v) => !v)}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            {showForm ? <X size={16} /> : <Plus size={16} />}
            {showForm ? 'Cancel' : 'Add Location'}
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {/* Create form */}
      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-xl border border-blue-200 bg-blue-50 p-6 space-y-4"
        >
          <h2 className="font-semibold text-blue-900">New Location</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                placeholder="e.g. Nilgiri Block A Washroom"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">Hostel *</label>
              <input
                required
                value={form.hostel}
                onChange={(e) => set('hostel', e.target.value)}
                placeholder="e.g. Nilgiri"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">Building</label>
              <input
                value={form.building}
                onChange={(e) => set('building', e.target.value)}
                placeholder="e.g. Block A"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">Floor</label>
              <input
                value={form.floor}
                onChange={(e) => set('floor', e.target.value)}
                placeholder="e.g. Ground Floor"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Facility Type *
              </label>
              <select
                value={form.facilityType}
                onChange={(e) => set('facilityType', e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              >
                {FACILITY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">Description</label>
              <input
                value={form.description}
                onChange={(e) => set('description', e.target.value)}
                placeholder="Optional description"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting ? 'Creating…' : 'Create Location'}
            </button>
          </div>
        </form>
      )}

      {/* Locations table */}
      {locations.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 py-16 text-center">
          <MapPin size={40} className="mx-auto mb-3 text-gray-300" />
          <p className="text-sm font-medium text-gray-500">No locations registered yet.</p>
          {user?.role === 'college_admin' && (
            <p className="mt-1 text-xs text-gray-400">Click "Add Location" to get started.</p>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-600">Location</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600">Type</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600">Code</th>
                <th className="px-4 py-3 text-center font-semibold text-gray-600">Status</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {locations.map((loc) => (
                <tr key={loc._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{loc.name}</p>
                    <p className="text-xs text-gray-500">
                      {loc.hostel}
                      {loc.building ? ` · ${loc.building}` : ''}
                      {loc.floor ? ` · ${loc.floor}` : ''}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{loc.facilityType}</td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">
                    {loc.locationCode.slice(0, 8)}…
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        loc.isActive
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {loc.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleDownloadQr(loc)}
                        disabled={downloading === loc._id}
                        title="Download QR code"
                        className="flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                      >
                        {downloading === loc._id ? (
                          <span className="animate-spin">⏳</span>
                        ) : (
                          <Download size={13} />
                        )}
                        QR
                      </button>
                      <button
                        onClick={() => handleToggleActive(loc)}
                        disabled={toggling === loc._id}
                        title={loc.isActive ? 'Deactivate' : 'Activate'}
                        className="rounded-lg border border-gray-200 p-1.5 text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                      >
                        {loc.isActive ? (
                          <ToggleRight size={16} className="text-green-600" />
                        ) : (
                          <ToggleLeft size={16} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-gray-400">
        <QrCode size={12} className="mr-1 inline" />
        QR codes encode only an opaque location identifier — no names or personal data.
      </p>
    </div>
  );
}
