/**
 * src/components/layouts/DashboardLayout.jsx
 * Shared layout for all authenticated (patient/doctor/admin) areas.
 */

import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import {
  FaHome, FaCalendarAlt, FaFileMedical, FaReceipt,
  FaRobot, FaUsers, FaUserMd, FaCog, FaSignOutAlt,
} from 'react-icons/fa';

const NAV_ITEMS = {
  patient: [
    { to: '/patient',              icon: <FaHome />,         label: 'Dashboard' },
    { to: '/patient/appointments', icon: <FaCalendarAlt />,  label: 'Appointments' },
    { to: '/patient/records',      icon: <FaFileMedical />,  label: 'Medical Records' },
    { to: '/patient/billing',      icon: <FaReceipt />,      label: 'Billing' },
    { to: '/patient/ai-chat',      icon: <FaRobot />,        label: 'AI Health Bot' },
  ],
  doctor: [
    { to: '/doctor',          icon: <FaHome />,   label: 'Dashboard' },
    { to: '/doctor/patients', icon: <FaUsers />,  label: 'My Patients' },
  ],
  staff: [
    { to: '/staff', icon: <FaHome />,        label: 'Dashboard' },
    { to: '/staff', icon: <FaCalendarAlt />, label: 'Appointments' },
  ],
  admin: [
    { to: '/admin',       icon: <FaHome />,    label: 'Dashboard' },
    { to: '/admin/users', icon: <FaUsers />,   label: 'Manage Users' },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const navItems = NAV_ITEMS[user?.role] || NAV_ITEMS.patient;

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-100 flex flex-col">
        <div className="p-6 border-b border-slate-100">
          <h1 className="text-xl font-bold text-primary-500">🏥 MedCore</h1>
          <p className="text-xs text-slate-400 mt-1 capitalize">{user?.role} Portal</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-50 text-primary-600'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                }`
              }
            >
              <span className="text-base">{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold text-sm">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div>
              <p className="text-sm font-medium text-slate-700">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-slate-400">{user?.email}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-red-400 hover:text-red-600 transition-colors w-full">
            <FaSignOutAlt /> Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
