import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 px-4 py-12">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-blue-800">CampusSphere</h1>
        <p className="mt-1 text-sm text-gray-500">Smart Campus Management Platform</p>
      </div>
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">{children}</div>
    </div>
  );
}
