import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import StudentDashboardPage from './pages/student/DashboardPage';
import AnnouncementsPage from './pages/student/AnnouncementsPage';
import AnnouncementDetailPage from './pages/student/AnnouncementDetailPage';
import ComplaintsPage from './pages/student/ComplaintsPage';
import CreateComplaintPage from './pages/student/CreateComplaintPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import ManageComplaintsPage from './pages/admin/ManageComplaintsPage';
import CreateAnnouncementPage from './pages/admin/CreateAnnouncementPage';
import ManageLocationsPage from './pages/admin/ManageLocationsPage';
import CampusPulsePage from './pages/admin/CampusPulsePage';
import ReportPage from './pages/student/ReportPage';

function RootRedirect() {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={user?.role === 'student' ? '/dashboard' : '/admin'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: { borderRadius: '10px', fontSize: '14px' },
          }}
        />
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Student routes */}
          <Route element={<ProtectedRoute roles={['student']} />}>
            <Route path="/dashboard" element={<StudentDashboardPage />} />
            <Route path="/complaints" element={<ComplaintsPage />} />
            <Route path="/complaints/new" element={<CreateComplaintPage />} />
          </Route>

          {/* Shared: all authenticated users can read announcements */}
          <Route element={<ProtectedRoute roles={['student', 'hostel_admin', 'college_admin']} />}>
            <Route path="/announcements" element={<AnnouncementsPage />} />
            <Route path="/announcements/:id" element={<AnnouncementDetailPage />} />
          </Route>

          {/* Admin routes */}
          <Route element={<ProtectedRoute roles={['hostel_admin', 'college_admin']} />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/complaints" element={<ManageComplaintsPage />} />
            <Route path="/admin/locations" element={<ManageLocationsPage />} />
            <Route path="/admin/pulse" element={<CampusPulsePage />} />
          </Route>
          <Route element={<ProtectedRoute roles={['college_admin']} />}>
            <Route path="/admin/announcements/new" element={<CreateAnnouncementPage />} />
          </Route>

          {/* Public QR report page */}
          <Route path="/report/:code" element={<ReportPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
