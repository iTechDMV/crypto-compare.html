import { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-primary-800 text-white p-4">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">ThreatSignal MSP</h1>
          <div className="flex gap-4 items-center">
            <Link to="/" className="hover:text-primary-200">Dashboard</Link>
            <Link to="/clients" className="hover:text-primary-200">Clients</Link>
            <Link to="/alerts" className="hover:text-primary-200">Alerts</Link>
            <Link to="/incidents" className="hover:text-primary-200">Incidents</Link>
            <Link to="/compliance" className="hover:text-primary-200">Compliance</Link>
            <Link to="/billing" className="hover:text-primary-200">Billing</Link>
            <Link to="/playbooks" className="hover:text-primary-200">Playbooks</Link>
            <div className="ml-4 flex items-center gap-2">
              <span className="text-sm">{user?.firstName} {user?.lastName}</span>
              <button 
                onClick={handleLogout}
                className="bg-primary-600 hover:bg-primary-700 px-3 py-1 rounded"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="container mx-auto p-6">
        {children}
      </main>
    </div>
  );
}
