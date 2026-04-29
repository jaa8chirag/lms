import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Store
import { useTenantStore } from './store/tenantStore';
import { useAuthStore } from './store/authStore';

// Layouts
import PublicSiteLayout from './layouts/PublicSiteLayout';
import DashboardLayout from './layouts/DashboardLayout';
import AdminLayout from './layouts/AdminLayout';
import SaasLayout from './layouts/SaasLayout';
import InstructorLayout from './layouts/InstructorLayout';

// Public Pages
import HomePage from './pages/public/HomePage';
import CoursesPage from './pages/public/CoursesPage';
import CourseDetailPage from './pages/public/CourseDetailPage';
import DynamicPage from './pages/public/DynamicPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import CoursePlayerPage from './pages/student/CoursePlayerPage';
import StudentProfilePage from './pages/student/StudentProfilePage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import SaasDashboard from './pages/saas/SaasDashboard';
import TenantManager from './pages/saas/TenantManager';
import PlanManager from './pages/saas/PlanManager';
import Transactions from './pages/saas/Transactions';
import AdminCourses from './pages/admin/AdminCourses';
import AdminUsers from './pages/admin/AdminUsers';
import AdminPayments from './pages/admin/AdminPayments';
import WebsiteBuilder from './pages/admin/WebsiteBuilder';
import AdminDomainManager from './pages/admin/AdminDomainManager';
import AdminActivityLogs from './pages/admin/AdminActivityLogs';
import AdminSchedule from './pages/admin/AdminSchedule';

// Instructor Pages
import InstructorDashboard from './pages/instructor/InstructorDashboard';
import InstructorLiveClasses from './pages/instructor/InstructorLiveClasses';
import InstructorAnalytics from './pages/instructor/InstructorAnalytics';
import InstructorCourseEdit from './pages/instructor/InstructorCourseEdit';
import InstructorAttendance from './pages/instructor/InstructorAttendance';

// Student Pages
import StudentProgressDashboard from './pages/student/StudentProgressDashboard';

// Loading
import LoadingScreen from './components/shared/LoadingScreen';

/**
 * Protected route guard — redirects to /login if not authenticated.
 * Also enforces role-based access.
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  const { loadTenant, isLoaded, error } = useTenantStore();

  useEffect(() => {
    loadTenant();
  }, []);

  if (!isLoaded) {
    return <LoadingScreen />;
  }

  const isSaasPath = window.location.pathname.startsWith('/saas');
  const isAuthPath = ['/login', '/register', '/forgot-password'].includes(window.location.pathname);

  if (error && !isSaasPath && !isAuthPath) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px', color: '#94a3b8' }}>
        <h2 style={{ fontSize: 24, marginBottom: 12 }}>Academy Not Found</h2>
        <p>This subdomain doesn't seem to be registered on our platform.</p>
        <div style={{ marginTop: 24 }}>
           <a href="/login" style={{ color: '#6366f1', textDecoration: 'underline' }}>Go to Global Login</a>
        </div>
      </div>
    );
  }

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: '#1a1929', color: '#f1f5f9', border: '1px solid rgba(255,255,255,0.08)' },
          success: { iconTheme: { primary: '#10b981', secondary: '#f1f5f9' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#f1f5f9' } },
        }}
      />

      <Routes>
        {/* ===== PUBLIC WEBSITE ROUTES ===== */}
        <Route element={<PublicSiteLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/course/:slug" element={<CourseDetailPage />} />
          <Route path="/page/:slug" element={<DynamicPage />} />
        </Route>

        {/* ===== AUTH ROUTES ===== */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* ===== STUDENT DASHBOARD ROUTES ===== */}
        <Route path="/dashboard" element={
          <ProtectedRoute allowedRoles={['student', 'instructor', 'org_admin', 'super_admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }>
          <Route index element={<StudentDashboard />} />
          <Route path="progress" element={<StudentProgressDashboard />} />
          <Route path="profile" element={<StudentProfilePage />} />
        </Route>

        {/* Course player is full-screen, separate layout */}
        <Route path="/dashboard/course/:courseId/play" element={
          <ProtectedRoute allowedRoles={['student', 'instructor', 'org_admin']}>
            <CoursePlayerPage />
          </ProtectedRoute>
        } />

        {/* ===== SUPER ADMIN (SAAS) ROUTES ===== */}
        <Route path="/saas" element={
          <ProtectedRoute allowedRoles={['super_admin']}>
            <SaasLayout />
          </ProtectedRoute>
        }>
          <Route index element={<SaasDashboard />} />
          <Route path="tenants" element={<TenantManager />} />
          <Route path="plans" element={<PlanManager />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="tickets" element={<div style={{padding:40, color:'white'}}>Tickets Coming Soon</div>} />
        </Route>

        {/* ===== ORG ADMIN ROUTES ===== */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['org_admin', 'super_admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }>
          <Route index element={<AdminDashboard />} />
          <Route path="courses" element={<AdminCourses />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="builder" element={<WebsiteBuilder />} />
          <Route path="domains" element={<AdminDomainManager />} />
          <Route path="logs" element={<AdminActivityLogs />} />
          <Route path="schedule" element={<AdminSchedule />} />
        </Route>

        {/* ===== INSTRUCTOR ROUTES ===== */}
        <Route path="/instructor" element={
          <ProtectedRoute allowedRoles={['instructor', 'org_admin']}>
            <InstructorLayout />
          </ProtectedRoute>
        }>
          <Route index element={<InstructorDashboard />} />
          <Route path="live-classes" element={<InstructorLiveClasses />} />
          <Route path="attendance" element={<InstructorAttendance />} />
          <Route path="analytics" element={<InstructorAnalytics />} />
        </Route>

        <Route path="/instructor/courses/:courseId/edit" element={
          <ProtectedRoute allowedRoles={['instructor', 'org_admin']}>
            <InstructorCourseEdit />
          </ProtectedRoute>
        } />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
