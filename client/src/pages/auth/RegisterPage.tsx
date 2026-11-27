import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import AuthLayout from '../../layouts/AuthLayout';
import type { UserRole } from '../../types';

export default function RegisterPage() {
  const { register, isLoading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: '',
    password: '',
    fullName: '',
    role: 'student' as UserRole,
    hostel: '',
    roomNumber: '',
    assignedHostel: '',
  });
  const [error, setError] = useState('');

  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const payload: Record<string, string> = {
        email: form.email,
        password: form.password,
        fullName: form.fullName,
        role: form.role,
      };
      if (form.role === 'student') {
        if (form.hostel) payload.hostel = form.hostel;
        if (form.roomNumber) payload.roomNumber = form.roomNumber;
      }
      if (form.role === 'hostel_admin' && form.assignedHostel) {
        payload.assignedHostel = form.assignedHostel;
      }
      await register(payload as Parameters<typeof register>[0]);
      navigate(form.role === 'student' ? '/dashboard' : '/admin', { replace: true });
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? ((err as { response?: { data?: { message?: string; error?: string } } }).response?.data
              ?.message ??
              (err as { response?: { data?: { error?: string } } }).response?.data?.error ??
              err.message)
          : 'Registration failed.';
      setError(msg);
    }
  };

  return (
    <AuthLayout>
      <h2 className="mb-6 text-2xl font-bold text-gray-900">Create your account</h2>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">Full Name</label>
          <input
            required
            value={form.fullName}
            onChange={(e) => set('fullName', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            placeholder="Shravani Rawat"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => set('email', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">Password</label>
          <input
            type="password"
            required
            minLength={8}
            value={form.password}
            onChange={(e) => set('password', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            placeholder="Min 8 chars, uppercase, lowercase, number"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">Role</label>
          <select
            value={form.role}
            onChange={(e) => set('role', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          >
            <option value="student">Student</option>
            <option value="hostel_admin">Hostel Admin</option>
            <option value="college_admin">College Admin</option>
          </select>
        </div>

        {form.role === 'student' && (
          <>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Hostel (optional)
              </label>
              <input
                value={form.hostel}
                onChange={(e) => set('hostel', e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                placeholder="e.g. Nilgiri"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Room Number (optional)
              </label>
              <input
                value={form.roomNumber}
                onChange={(e) => set('roomNumber', e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                placeholder="e.g. 204"
              />
            </div>
          </>
        )}

        {form.role === 'hostel_admin' && (
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Assigned Hostel
            </label>
            <input
              value={form.assignedHostel}
              onChange={(e) => set('assignedHostel', e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              placeholder="e.g. Nilgiri"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-blue-600 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
