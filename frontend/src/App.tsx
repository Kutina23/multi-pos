import React, { useState, useEffect } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { TenantProvider } from './contexts/TenantContext';
import DashboardLayout from './components/Layout/DashboardLayout';
import DashboardHome from './components/Dashboard/DashboardHome';
import ProductionPOSScreen from './components/POS/POSScreen';
import ProductManagement from './components/Products/ProductManagement';
import CustomerManagement from './components/Customers/CustomerManagement';
import TenantManagement from './components/Tenant/TenantManagement';
import UserManagement from './components/Users/UserManagement';
import StoreManagement from './components/Stores/StoreManagement';
import ChannelManagement from './components/Stores/ChannelManagement';
import SalesManagement from './components/Sales/SalesManagement';
import AnalyticsDashboard from './components/Reporting/AnalyticsDashboard';
import SuperAdminPanel from './components/SuperAdmin/SuperAdminPanel';
import ReturnManagement from './components/Returns/ReturnManagement';
import RefundManagement from './components/Refunds/RefundManagement';
import OnlineStoreManagement from './components/OnlineStore/OnlineStoreManagement';
import TechSupportPanel from './components/TechSupport/TechSupportPanel';
import SettingsPanel from './components/Settings/SettingsPanel';
import SupplierManagement from './components/Suppliers/SupplierManagement';
import SystemLogs from './components/System/SystemLogs';
import SystemMaintenance from './components/System/SystemMaintenance';
import APIKeyManagement from './components/System/APIKeyManagement';
import DatabaseBackup from './components/System/DatabaseBackup';
import Homepage from './components/Homepage';

function App() {
  return (
    <AuthProvider>
      <TenantProvider>
        <AppContent />
      </TenantProvider>
    </AuthProvider>
  );
}

function AppContent() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentView, setCurrentView] = useState<'dashboard' | 'pos' | 'products' | 'customers' | 'tenants' | 'users' | 'stores' | 'channels' | 'suppliers' | 'sales' | 'returns' | 'refunds' | 'online-store' | 'tech-support' | 'settings' | 'reports' | 'super-admin' | 'system-logs' | 'system-maintenance' | 'api-keys' | 'database-backup'>('dashboard');

  // For demo purposes, we'll simulate authentication
  // In a real app, this would check JWT tokens, session, etc.
  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentView('dashboard');
  };

  // Handle hash-based navigation
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      if (hash === 'pos') {
        setCurrentView('pos');
      } else if (hash === 'products') {
        setCurrentView('products');
      } else if (hash === 'customers') {
        setCurrentView('customers');
      } else if (hash === 'tenants') {
        setCurrentView('tenants');
      } else if (hash === 'users') {
        setCurrentView('users');
      } else if (hash === 'stores') {
        setCurrentView('stores');
      } else if (hash === 'channels') {
        setCurrentView('channels');
      } else if (hash === 'suppliers') {
        setCurrentView('suppliers');
      } else if (hash === 'sales') {
        setCurrentView('sales');
      } else if (hash === 'returns') {
        setCurrentView('returns');
      } else if (hash === 'refunds') {
        setCurrentView('refunds');
      } else if (hash === 'online-store') {
        setCurrentView('online-store');
      } else if (hash === 'tech-support') {
        setCurrentView('tech-support');
      } else if (hash === 'settings') {
        setCurrentView('settings');
      } else if (hash === 'reports') {
        setCurrentView('reports');
      } else if (hash === 'super-admin') {
        setCurrentView('super-admin');
      } else if (hash === 'system-logs') {
        setCurrentView('system-logs');
      } else if (hash === 'system-maintenance') {
        setCurrentView('system-maintenance');
      } else if (hash === 'api-keys') {
        setCurrentView('api-keys');
      } else if (hash === 'database-backup') {
        setCurrentView('database-backup');
      } else {
        setCurrentView('dashboard');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  if (!isAuthenticated) {
    return <Homepage onLogin={handleLogin} />;
  }

  // Wrap all authenticated views with DashboardLayout (includes sidebar)
  const renderWithLayout = (title: string, component: React.ReactNode, onBack?: () => void) => (
    <DashboardLayout title={title} onBack={onBack}>
      {component}
    </DashboardLayout>
  );

  if (currentView === 'pos') {
    return renderWithLayout('Point of Sale', <ProductionPOSScreen onBack={() => setCurrentView('dashboard')} />, () => setCurrentView('dashboard'));
  }

  if (currentView === 'products') {
    return renderWithLayout('Product Management', <ProductManagement onBack={() => setCurrentView('dashboard')} />, () => setCurrentView('dashboard'));
  }

  if (currentView === 'customers') {
    return renderWithLayout('Customer Management', <CustomerManagement onBack={() => setCurrentView('dashboard')} />, () => setCurrentView('dashboard'));
  }

  if (currentView === 'tenants') {
    return renderWithLayout('Tenant Management', <TenantManagement onBack={() => setCurrentView('dashboard')} />, () => setCurrentView('dashboard'));
  }

  if (currentView === 'users') {
    return renderWithLayout('User Management', <UserManagement onBack={() => setCurrentView('dashboard')} />, () => setCurrentView('dashboard'));
  }

  if (currentView === 'stores') {
    return renderWithLayout('Store Management', <StoreManagement onBack={() => setCurrentView('dashboard')} />, () => setCurrentView('dashboard'));
  }

  if (currentView === 'channels') {
    return renderWithLayout('Channel Management', <ChannelManagement onBack={() => setCurrentView('dashboard')} />, () => setCurrentView('dashboard'));
  }

  if (currentView === 'suppliers') {
    return renderWithLayout('Supplier Management', <SupplierManagement />);
  }

  if (currentView === 'sales') {
    return renderWithLayout('Sales Management', <SalesManagement onBack={() => setCurrentView('dashboard')} />, () => setCurrentView('dashboard'));
  }

  if (currentView === 'returns') {
    return renderWithLayout('Return Management', <ReturnManagement />);
  }

  if (currentView === 'refunds') {
    return renderWithLayout('Refund Management', <RefundManagement />);
  }

  if (currentView === 'online-store') {
    return renderWithLayout('Online Store Management', <OnlineStoreManagement />);
  }

  if (currentView === 'tech-support') {
    return renderWithLayout('Technical Support', <TechSupportPanel />);
  }

  if (currentView === 'settings') {
    return renderWithLayout('Settings', <SettingsPanel />);
  }

  if (currentView === 'reports') {
    return renderWithLayout('Analytics Dashboard', <AnalyticsDashboard onBack={() => setCurrentView('dashboard')} />, () => setCurrentView('dashboard'));
  }

  if (currentView === 'super-admin') {
    return renderWithLayout('Super Admin Panel', <SuperAdminPanel onBack={() => setCurrentView('dashboard')} />, () => setCurrentView('dashboard'));
  }

  if (currentView === 'system-logs') {
    return renderWithLayout('System Logs', <SystemLogs />);
  }

  if (currentView === 'system-maintenance') {
    return renderWithLayout('System Maintenance', <SystemMaintenance />);
  }

  if (currentView === 'api-keys') {
    return renderWithLayout('API Key Management', <APIKeyManagement />);
  }

  if (currentView === 'database-backup') {
    return renderWithLayout('Database Backup', <DatabaseBackup />);
  }

  return renderWithLayout('Dashboard', <DashboardHome />);
}

export default App;
