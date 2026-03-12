import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';

// Layouts
import PublicLayout  from './components/layouts/PublicLayout';
import DashboardLayout from './components/layouts/DashboardLayout';

// Pages — Public
import LoginPage    from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import LandingPage  from './pages/LandingPage';

// Pages — Patient
import PatientDashboard   from './pages/patient/Dashboard';
import AppointmentsPage   from './pages/patient/Appointments';
import MedicalRecordsPage from './pages/patient/MedicalRecords';
import BillingPage        from './pages/patient/Billing';
import AIChatbotPage      from './pages/patient/AIChatbot';

// Pages — Doctor
import DoctorDashboard    from './pages/doctor/Dashboard';
import MyPatientsPage     from './pages/doctor/MyPatients';

// Pages — Staff
import StaffDashboard     from './pages/staff/Dashboard';

// Pages — Admin
import AdminDashboard     from './pages/admin/Dashboard';
import ManageUsers        from './pages/admin/ManageUsers';

// ── Protected Route wrapper ───────────────────────────────────────────────────
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, token } = useAuthStore();
  if (!token) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user?.role)) return <Navigate to="/" replace />;
  return children;
};

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route element={<PublicLayout />}>
        <Route path="/"        element={<LandingPage />} />
        <Route path="/login"   element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Patient routes */}
      <Route element={<ProtectedRoute allowedRoles={['patient']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/patient"               element={<PatientDashboard />} />
        <Route path="/patient/appointments"  element={<AppointmentsPage />} />
        <Route path="/patient/records"       element={<MedicalRecordsPage />} />
        <Route path="/patient/billing"       element={<BillingPage />} />
        <Route path="/patient/ai-chat"       element={<AIChatbotPage />} />
      </Route>

      {/* Doctor routes */}
      <Route element={<ProtectedRoute allowedRoles={['doctor']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/doctor"          element={<DoctorDashboard />} />
        <Route path="/doctor/patients" element={<MyPatientsPage />} />
      </Route>

      {/* Staff routes */}
      <Route element={<ProtectedRoute allowedRoles={['staff']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/staff" element={<StaffDashboard />} />
      </Route>

      {/* Admin routes */}
      <Route element={<ProtectedRoute allowedRoles={['admin','super_admin']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/admin"       element={<AdminDashboard />} />
        <Route path="/admin/users" element={<ManageUsers />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
