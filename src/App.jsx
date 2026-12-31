import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useAuth } from './context/AuthContext';
import { TopProgress } from './components/Loading';
import ErrorBoundary from './components/ErrorBoundary';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ResourcePage from './pages/ResourcePage';
import ReportPage from './pages/ReportPage';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import AuditLog from './pages/AuditLog';
import PrintDocument from './pages/PrintDocument';
import EssPage from './pages/EssPage';
import AttendancePage from './pages/AttendancePage';
import LeavePage from './pages/LeavePage';
import PayrollPage from './pages/PayrollPage';
import CompaniesPage from './pages/CompaniesPage';

function RequireAuth({ children }) {
  const { token, ready } = useAuth();
  if (!ready) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', bgcolor: 'background.default' }}>
        <CircularProgress size={32} />
      </Box>
    );
  }
  return token ? children : <Navigate to="/login" replace />;
}

function PublicOrAppLayout() {
  const { pathname } = useLocation();
  const { token, ready } = useAuth();

  if (!ready) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', bgcolor: 'background.default' }}>
        <CircularProgress size={32} />
      </Box>
    );
  }
  if (token) return <Layout />;
  if (pathname === '/') return <LandingPage />;
  return <Navigate to="/login" replace />;
}

export default function App() {
  const location = useLocation();
  const eb = el => <ErrorBoundary key={location.pathname}>{el}</ErrorBoundary>;

  return (
    <>
      <TopProgress />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/print/:key/:id"
          element={<RequireAuth><ErrorBoundary><PrintDocument /></ErrorBoundary></RequireAuth>}
        />
        <Route element={<PublicOrAppLayout />}>
          <Route index element={eb(<Dashboard />)} />
          <Route path="r/:key" element={eb(<ResourcePage />)} />
          <Route path="r/:key/:id" element={eb(<ResourcePage />)} />
          <Route path="reports" element={eb(<ReportPage />)} />
          <Route path="reports/:slug" element={eb(<ReportPage />)} />
          <Route path="audit" element={eb(<AuditLog />)} />
          <Route path="profile" element={eb(<Profile />)} />
          <Route path="settings" element={eb(<Settings />)} />
          <Route path="ess" element={eb(<EssPage />)} />
          <Route path="hr/attendance" element={eb(<AttendancePage />)} />
          <Route path="hr/leave" element={eb(<LeavePage />)} />
          <Route path="hr/payroll" element={eb(<PayrollPage />)} />
          <Route path="companies" element={eb(<CompaniesPage />)} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
