import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import MasterLayout from './layouts/MasterLayout';
import LandingPage from './pages/LandingPage';
import DashboardSkeleton from './components/DashboardSkeleton';

// Lazy load heavy dashboard pages
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const StudentsPage = lazy(() => import('./pages/StudentsPage'));
const RoomsPage = lazy(() => import('./pages/RoomsPage'));
const ComplaintsPage = lazy(() => import('./pages/ComplaintsPage'));
const LeavesPage = lazy(() => import('./pages/LeavesPage'));
const PaymentsPage = lazy(() => import('./pages/PaymentsPage'));
const EntryExitPage = lazy(() => import('./pages/EntryExitPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const AnalysisPage = lazy(() => import('./pages/AnalysisPage'));
const AllocationsPage = lazy(() => import('./pages/AllocationsPage'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <Suspense fallback={<DashboardSkeleton />}>
            <Routes>
              {/* Marketing Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected Management Routes */}
              <Route path="/dashboard" element={<ProtectedRoute />}>
                <Route element={<MasterLayout />}>
                  <Route index element={<AdminDashboard />} />
                  <Route path="students" element={<StudentsPage />} />
                  <Route path="rooms" element={<RoomsPage />} />
                  <Route path="complaints" element={<ComplaintsPage />} />
                  <Route path="leaves" element={<LeavesPage />} />
                  <Route path="logs" element={<EntryExitPage />} />
                  <Route path="payments" element={<PaymentsPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="analytics" element={<AnalysisPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                  <Route path="allocations" element={<AllocationsPage />} />
                </Route>
              </Route>
            </Routes>
          </Suspense>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                borderRadius: '12px',
                background: '#2F4F4F',
                color: '#F6F5F2',
                fontSize: '14px',
                padding: '12px 16px',
                fontWeight: '600',
              },
              success: { 
                iconTheme: { 
                  primary: '#A8BBA3', 
                  secondary: '#2F4F4F' 
                } 
              },
              error: { 
                iconTheme: { 
                  primary: '#FF6B6B', 
                  secondary: '#fff' 
                } 
              },
            }}
          />
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
