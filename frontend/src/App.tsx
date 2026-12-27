import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { Role } from '@/types';
import { LandingPage } from '@/pages/LandingPage';
import { LoginPage, RegisterPage } from '@/pages/AuthPages';
import { PatientPortal } from '@/pages/patient/PatientPortal';
import { DoctorPortal } from '@/pages/doctor/DoctorPortal';
import { AdminPortal } from '@/pages/admin/AdminPortal';

const ProtectedRoute: React.FC<{ allowedRole: Role; children: React.ReactNode }> = ({ allowedRole, children }) => {
  const { user, loading, getPortalHome } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f8fc]">
        <div className="w-10 h-10 border-4 border-medical-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== allowedRole) return <Navigate to={getPortalHome(user.role)} replace />;
  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/patient/*"
            element={
              <ProtectedRoute allowedRole="ROLE_PATIENT">
                <PatientPortal />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor/*"
            element={
              <ProtectedRoute allowedRole="ROLE_DOCTOR">
                <DoctorPortal />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute allowedRole="ROLE_SUPER_ADMIN">
                <AdminPortal />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
