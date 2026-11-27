import { useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Megaphone,
  FileText,
  Plus,
  ClipboardList,
  LogOut,
  Menu,
  X,
  User,
  MapPin,
  BarChart2,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface NavItem {
  to: string;
  icon: ReactNode;
  label: string;
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const studentNav: NavItem[] = [
    { to: '/dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
    { to: '/announcements', icon: <Megaphone size={18} />, label: 'Announcements' },
    { to: '/complaints', icon: <FileText size={18} />, label: 'My Complaints' },
    { to: '/complaints/new', icon: <Plus size={18} />, label: 'New Complaint' },
  ];

  const hostelAdminNav: NavItem[] = [
    { to: '/admin', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
    { to: '/announcements', icon: <Megaphone size={18} />, label: 'Announcements' },
    { to: '/admin/complaints', icon: <ClipboardList size={18} />, label: 'Complaints' },
    { to: '/admin/locations', icon: <MapPin size={18} />, label: 'Locations' },
    { to: '/admin/pulse', icon: <BarChart2 size={18} />, label: 'Campus Pulse' },
  ];

  const collegeAdminNav: NavItem[] = [
    { to: '/admin', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
    { to: '/announcements', icon: <Megaphone size={18} />, label: 'Announcements' },
    { to: '/admin/complaints', icon: <ClipboardList size={18} />, label: 'Complaints' },
    { to: '/admin/locations', icon: <MapPin size={18} />, label: 'Locations' },
    { to: '/admin/pulse', icon: <BarChart2 size={18} />, label: 'Campus Pulse' },
    {
      to: '/admin/announcements/new',
      icon: <Plus size={18} />,
      label: 'New Announcement',
    },
  ];

  const navItems =
    user?.role === 'student'
      ? studentNav
      : user?.role === 'college_admin'
      ? collegeAdminNav
      : hostelAdminNav;

  const roleBadge: Record<string, string> = {
    student: 'Student',
    hostel_admin: 'Hostel Admin',
    college_admin: 'College Admin',
  };

  const Sidebar = () => (
    <div className="flex h-full w-64 flex-col bg-blue-900">
      <div className="flex h-16 items-center px-6">
        <span className="text-xl font-bold text-white">CampusSphere</span>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/admin' || item.to === '/dashboard'}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-700 text-white'
                  : 'text-blue-100 hover:bg-blue-800 hover:text-white'
              }`
            }
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-blue-800 p-4">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-700">
            <User size={16} className="text-white" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">{user?.fullName}</p>
            <p className="truncate text-xs text-blue-300">
              {roleBadge[user?.role ?? 'student']}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-blue-200 hover:bg-blue-800 hover:text-white"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:flex-shrink-0">
        <Sidebar />
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-gray-600 opacity-75"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative flex h-full w-64 flex-col">
            <Sidebar />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile header */}
        <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 md:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-gray-500 hover:text-gray-700"
          >
            <Menu size={24} />
          </button>
          <span className="font-semibold text-blue-900">CampusSphere</span>
          <button onClick={() => setSidebarOpen(false)} className="text-gray-500 md:hidden">
            {sidebarOpen ? <X size={24} /> : null}
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
