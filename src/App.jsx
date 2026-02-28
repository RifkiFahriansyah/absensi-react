import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import EmployeeLayout from './layouts/EmployeeLayout';
import BossLayout from './layouts/BossLayout';
import EmployeeDashboard from './pages/employee/Dashboard';
import CheckIn from './pages/employee/CheckIn';
import CheckOut from './pages/employee/CheckOut';
import History from './pages/employee/History';
import EmployeeLeaves from './pages/employee/Leaves';
import CreateLeave from './pages/employee/CreateLeave';
import BossDashboard from './pages/boss/Dashboard';
import Monitor from './pages/boss/Monitor';
import Employees from './pages/boss/Employees';
import CreateEmployee from './pages/boss/CreateEmployee';
import EditEmployee from './pages/boss/EditEmployee';
import LeaveApprovals from './pages/boss/LeaveApprovals';
import Reports from './pages/boss/Reports';
import Settings from './pages/boss/Settings';

function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-primary-50/30 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
          <p className="text-sm text-gray-500 font-medium">Memuat...</p>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'boss' ? '/boss/dashboard' : '/employee/dashboard'} replace />;
  }

  return children;
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-primary-50/30 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
          <p className="text-sm text-gray-500 font-medium">Memuat...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={user.role === 'boss' ? '/boss/dashboard' : '/employee/dashboard'} replace /> : <Login />} />

      {/* Employee Routes */}
      <Route path="/employee" element={<ProtectedRoute role="employee"><EmployeeLayout /></ProtectedRoute>}>
        <Route path="dashboard" element={<EmployeeDashboard />} />
        <Route path="check-in" element={<CheckIn />} />
        <Route path="check-out" element={<CheckOut />} />
        <Route path="history" element={<History />} />
        <Route path="leaves" element={<EmployeeLeaves />} />
        <Route path="leaves/create" element={<CreateLeave />} />
      </Route>

      {/* Boss Routes */}
      <Route path="/boss" element={<ProtectedRoute role="boss"><BossLayout /></ProtectedRoute>}>
        <Route path="dashboard" element={<BossDashboard />} />
        <Route path="monitor" element={<Monitor />} />
        <Route path="employees" element={<Employees />} />
        <Route path="employees/create" element={<CreateEmployee />} />
        <Route path="employees/:id/edit" element={<EditEmployee />} />
        <Route path="leaves" element={<LeaveApprovals />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Default redirect */}
      <Route path="*" element={
        user
          ? <Navigate to={user.role === 'boss' ? '/boss/dashboard' : '/employee/dashboard'} replace />
          : <Navigate to="/login" replace />
      } />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
