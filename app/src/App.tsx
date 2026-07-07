import { Routes, Route, Navigate } from 'react-router';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import Layout from '@/components/Layout';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Dashboard from '@/pages/Dashboard';
import Patients from '@/pages/Patients';
import Appointments from '@/pages/Appointments';
import VideoCall from '@/pages/VideoCall';
import HealthMetrics from '@/pages/HealthMetrics';
import AIAnalysis from '@/pages/AIAnalysis';
import Messages from '@/pages/Messages';
import Settings from '@/pages/Settings';
import Reports from '@/pages/Reports';
import PatientReports from '@/pages/PatientReports';
import BookAppointment from "@/pages/BookAppointment";
import FaceScan from "@/pages/FaceScan";
import DoctorReports from "./pages/DoctorReports";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <Layout>{children}</Layout>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={
        <PublicRoute>
          <Login />
        </PublicRoute>
      } />
      <Route path="/register" element={
        <PublicRoute>
          <Register />
        </PublicRoute>
      } />
      <Route path="/reports" element={
  <ProtectedRoute>
    <Reports />
  </ProtectedRoute>
} />
<Route path="/my-reports" element={
  <ProtectedRoute>
    <PatientReports />
  </ProtectedRoute>
} />
      <Route path="/" element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      } />
      <Route path="/patients" element={
        <ProtectedRoute>
          <Patients />
        </ProtectedRoute>
      } />
      <Route path="/appointments" element={
        <ProtectedRoute>
          <Appointments />
        </ProtectedRoute>
      } />
      <Route
  path="/book-appointment"
  element={
    <ProtectedRoute>
      <BookAppointment />
    </ProtectedRoute>
  }
/>
      <Route path="/video-call" element={
        <ProtectedRoute>
          <VideoCall />
        </ProtectedRoute>
      } />
      <Route path="/health-metrics" element={
        <ProtectedRoute>
          <HealthMetrics />
        </ProtectedRoute>
      } />
      <Route path="/ai-analysis" element={
        <ProtectedRoute>
          <AIAnalysis />
        </ProtectedRoute>
      } />
      <Route path="/messages" element={
        <ProtectedRoute>
          <Messages />
        </ProtectedRoute>
      } />
      <Route path="/settings" element={
        <ProtectedRoute>
          <Settings />
        </ProtectedRoute>
      } />
      <Route
  path="/face-scan"
  element={
    <ProtectedRoute>
      <FaceScan />
    </ProtectedRoute>
  }
/>
<Route
  path="/doctor-reports"
  element={<DoctorReports />}
/>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
