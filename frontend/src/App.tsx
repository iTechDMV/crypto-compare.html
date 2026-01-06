import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ClientList from './pages/ClientList';
import AlertList from './pages/AlertList';
import IncidentList from './pages/IncidentList';
import ComplianceReports from './pages/ComplianceReports';
import BillingDashboard from './pages/BillingDashboard';
import PlaybookMarketplace from './pages/PlaybookMarketplace';
import Layout from './components/Layout';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { token } = useAuthStore();
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  return <Layout>{children}</Layout>;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/clients" element={<ProtectedRoute><ClientList /></ProtectedRoute>} />
      <Route path="/alerts" element={<ProtectedRoute><AlertList /></ProtectedRoute>} />
      <Route path="/incidents" element={<ProtectedRoute><IncidentList /></ProtectedRoute>} />
      <Route path="/compliance" element={<ProtectedRoute><ComplianceReports /></ProtectedRoute>} />
      <Route path="/billing" element={<ProtectedRoute><BillingDashboard /></ProtectedRoute>} />
      <Route path="/playbooks" element={<ProtectedRoute><PlaybookMarketplace /></ProtectedRoute>} />
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
