import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

// Pages
import LandingPage from './pages/LandingPage';
import ReportAnimalPage from './pages/ReportAnimalPage';
import RescueMapPage from './pages/RescueMapPage';
import MyReportsPage from './pages/MyReportsPage';
import CaseDetailsPage from './pages/CaseDetailsPage';
import VolunteerDashboardPage from './pages/VolunteerDashboardPage';
import NgoDashboardPage from './pages/NgoDashboardPage';
import AdoptionPage from './pages/AdoptionPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import ProfilePage from './pages/ProfilePage';
import FirstAidChatbotPage from './pages/FirstAidChatbotPage';
import RoleProtectedRoute from './routes/RoleProtectedRoute';
import { ROLES } from './constants';

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <NotificationProvider>
          <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans antialiased">
            <Navbar />
            <main className="flex-1">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/map" element={<RescueMapPage />} />
                <Route path="/first-aid" element={<FirstAidChatbotPage />} />
                <Route path="/chatbot" element={<FirstAidChatbotPage />} />
                <Route path="/adoption" element={<AdoptionPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Authenticated Citizen & General Routes */}
                <Route
                  path="/report"
                  element={
                    <RoleProtectedRoute>
                      <ReportAnimalPage />
                    </RoleProtectedRoute>
                  }
                />
                <Route
                  path="/my-reports"
                  element={
                    <RoleProtectedRoute>
                      <MyReportsPage />
                    </RoleProtectedRoute>
                  }
                />
                <Route path="/cases/:id" element={<CaseDetailsPage />} />
                <Route
                  path="/profile"
                  element={
                    <RoleProtectedRoute>
                      <ProfilePage />
                    </RoleProtectedRoute>
                  }
                />

                {/* Volunteer Protected Route */}
                <Route
                  path="/volunteer/dashboard"
                  element={
                    <RoleProtectedRoute allowedRoles={[ROLES.VOLUNTEER, ROLES.ADMIN]}>
                      <VolunteerDashboardPage />
                    </RoleProtectedRoute>
                  }
                />

                {/* Vet / NGO Protected Route */}
                <Route
                  path="/ngo/dashboard"
                  element={
                    <RoleProtectedRoute allowedRoles={[ROLES.VET, ROLES.NGO, ROLES.ADMIN]}>
                      <NgoDashboardPage />
                    </RoleProtectedRoute>
                  }
                />

                {/* Admin Protected Route */}
                <Route
                  path="/admin/dashboard"
                  element={
                    <RoleProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                      <AdminDashboardPage />
                    </RoleProtectedRoute>
                  }
                />

                {/* Fallback route */}
                <Route path="*" element={<LandingPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </NotificationProvider>
      </AuthProvider>
    </Router>
  );
}
