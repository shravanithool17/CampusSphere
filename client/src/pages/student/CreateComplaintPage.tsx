import { useState, useRef, type FormEvent, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { createComplaint } from '../../services/complaintService';
import { getPresignedUrl, uploadToS3 } from '../../services/uploadService';
import type { ComplaintCategory } from '../../types';

const CATEGORIES: ComplaintCategory[] = ['Plumbing', 'Electricity', 'Furniture', 'Cleanliness', 'Other'];

export default function CreateComplaintPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    category: '' as ComplaintCategory | '',
    hostel: user?.hostel ?? '',
    roomNumber: user?.roomNumber ?? '',
    description: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setError('Only JPEG and PNG images are allowed.');
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError('');
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.category) { setError('Please select a category.'); return; }
    if (!form.hostel) { setError('Hostel is required.'); return; }
    if (!form.roomNumber) { setError('Room number is required.'); return; }

    setSubmitting(true);
    setError('');
    try {
      let imageUrl: string | undefined;

      if (imageFile) {
        const { uploadUrl, fileUrl } = await getPresignedUrl(imageFile.type);
        await uploadToS3(uploadUrl, imageFile);
        imageUrl = fileUrl;
      }

      await createComplaint({
        category: form.category,
        hostel: form.hostel,
        roomNumber: form.roomNumber,
        description: form.description,
        imageUrl,
      });

      toast.success('Complaint submitted successfully!');
      navigate('/complaints');
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? ((err as { response?: { data?: { message?: string; error?: string } } }).response?.data?.message ??
            (err as { response?: { data?: { error?: string } } }).response?.data?.error ??
            err.message)
          : 'Failed to submit complaint.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
      >
        <ArrowLeft size={16} /> Back
      </button>

      <div>
        <h1 className="text-2xl font-bold text-gray-900">File a Complaint</h1>
        <p className="mt-1 text-sm text-gray-500">
          Describe the issue and we'll get it resolved as soon as possible.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Category *</label>
            <select
              required
              value={form.category}
              onChange={(e) => set('category', e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            >
              <option value="">Select category</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Hostel *</label>
            <input
              required
              value={form.hostel}
              onChange={(e) => set('hostel', e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              placeholder="e.g. Nilgiri"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Room Number *</label>
            <input
              required
              value={form.roomNumber}
              onChange={(e) => set('roomNumber', e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              placeholder="e.g. 204"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">Description *</label>
          <textarea
            required
            rows={4}
            maxLength={1000}
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 resize-none"
            placeholder="Describe the issue in detail…"
          />
          <p className="mt-1 text-right text-xs text-gray-400">{form.description.length}/1000</p>
        </div>

        {/* Image upload */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Photo (optional — JPEG or PNG)
          </label>
          {imagePreview ? (
            <div className="relative inline-block">
              <img
                src={imagePreview}
                alt="Preview"
                className="h-32 w-32 rounded-lg object-cover border border-gray-200"
              />
              <button
                type="button"
                onClick={removeImage}
                className="absolute -right-2 -top-2 rounded-full bg-red-500 p-0.5 text-white hover:bg-red-600"
              >
                <X size={12} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-3 text-sm text-gray-500 hover:border-blue-400 hover:text-blue-500"
            >
              <Upload size={16} /> Upload photo
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png"
            onChange={handleImageChange}
            className="hidden"
          />
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? 'Submitting…' : 'Submit Complaint'}
          </button>
        </div>
      </form>
    </div>
  );
}
