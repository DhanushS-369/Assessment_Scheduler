import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';
import { Toaster } from 'sonner';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import RepDashboard from './pages/RepDashboard';
import PublicSchedule from './pages/PublicSchedule';
import DashboardLayout from './components/DashboardLayout';

const ProtectedRoute = ({ children, allowedRole }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div className="h-screen flex justify-center items-center">Loading...</div>;
  if (!user || user.role !== allowedRole) return <Navigate to="/login" />;
  return <DashboardLayout>{children}</DashboardLayout>;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={
        <div className="min-h-screen flex flex-col bg-gray-50">
          <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex h-16 justify-between items-center">
                <div className="flex flex-shrink-0 items-center gap-2">
                  <div className="h-8 w-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-sm">AS</div>
                  <span className="text-xl font-semibold text-gray-900 tracking-tight">AssessScheduler</span>
                </div>
              </div>
            </div>
          </nav>
          <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <PublicSchedule />
          </main>
        </div>
      } />
      <Route path="/login" element={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <Login />
        </div>
      } />
      <Route path="/admin/*" element={
        <ProtectedRoute allowedRole="admin">
          <AdminDashboard />
        </ProtectedRoute>
      } />
      <Route path="/rep/*" element={
        <ProtectedRoute allowedRole="rep">
          <RepDashboard />
        </ProtectedRoute>
      } />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" richColors closeButton />
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
