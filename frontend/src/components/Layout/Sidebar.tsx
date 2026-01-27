import React from 'react';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, toggleSidebar }) => {
  const { user, canAccessModule, logout } = useAuth();

  const getAllMenuItems = () => [
    { icon: '📊', label: 'Dashboard', path: '/dashboard', action: 'dashboard', module: 'dashboard' },
    { icon: '🛒', label: 'POS', path: '/pos', action: 'pos', module: 'pos' },
    { icon: '📦', label: 'Manage Products', path: '/products', action: 'products', module: 'products' },
    { icon: '👥', label: 'Manage Customers', path: '/customers', action: 'customers', module: 'customers' },
    { icon: '�', label: 'Manage Sales', path: '/sales', action: 'sales', module: 'sales' },
    { icon: '�', label: 'Manage Returns', path: '/returns', action: 'returns', module: 'returns' },
    { icon: '📈', label: 'View Reports', path: '/reports', action: 'reports', module: 'reports' },
    { icon: '🚚', label: 'Manage Suppliers', path: '/suppliers', action: 'suppliers', module: 'suppliers' },
    { icon: '�', label: 'Manage Tech Support', path: '/tech-support', action: 'tech-support', module: 'tech_support' },
    { icon: '�', label: 'View System Logs', path: '/system-logs', action: 'system-logs', module: 'system_logs' },
    { icon: '👤', label: 'Manage User Accounts', path: '/users', action: 'users', module: 'users' },
    { icon: '🛠️', label: 'System Maintenance', path: '/system-maintenance', action: 'system-maintenance', module: 'system_maintenance' },
    { icon: '�', label: 'Manage API Keys', path: '/api-keys', action: 'api-keys', module: 'api_keys' },
    { icon: '�', label: 'Database Backup', path: '/database-backup', action: 'database-backup', module: 'database_backup' },
    { icon: '🏪', label: 'Stores', path: '/stores', action: 'stores', module: 'stores' },
    { icon: '🏢', label: 'Tenants', path: '/tenants', action: 'tenants', module: 'tenants' },
    { icon: '⚙️', label: 'Settings', path: '/settings', action: 'settings', module: 'settings' },
  ];

  const menuItems = getAllMenuItems().filter(item => canAccessModule(item.module));

  const handleNavClick = (action: string) => {
    // In a real app, this would use React Router
    // For now, we'll just handle the navigation
    const routes: { [key: string]: string } = {
      'dashboard': '#dashboard',
      'pos': '#pos',
      'products': '#products',
      'customers': '#customers',
      'sales': '#sales',
      'returns': '#returns',
      'reports': '#reports',
      'suppliers': '#suppliers',
      'tech-support': '#tech-support',
      'system-logs': '#system-logs',
      'users': '#users',
      'system-maintenance': '#system-maintenance',
      'api-keys': '#api-keys',
      'database-backup': '#database-backup',
      'stores': '#stores',
      'tenants': '#tenants',
      'settings': '#settings'
    };
    
    window.location.hash = routes[action] || '#dashboard';
  };

  const handleLogout = () => {
    logout();
    window.location.hash = '#';
  };

  return (
    <div className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <span className="logo-icon">POS</span>
          {isOpen && <span className="logo-text">Multi-POS</span>}
        </div>
        <button className="sidebar-toggle" onClick={toggleSidebar}>
          {isOpen ? '◀' : '▶'}
        </button>
      </div>
      
      <nav className="sidebar-nav">
        <ul className="nav-list">
          {menuItems.map((item, index) => (
            <li key={index} className="nav-item">
              <a href={item.path} className="nav-link" onClick={(e) => { e.preventDefault(); handleNavClick(item.action); }}>
                <span className="nav-icon">{item.icon}</span>
                {isOpen && <span className="nav-label">{item.label}</span>}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">👤</div>
          {isOpen && (
            <div className="user-details">
              <div className="user-name">{user?.name || 'Guest'}</div>
              <div className="user-role">{user?.role?.replace('_', ' ') || 'Unknown'}</div>
            </div>
          )}
        </div>
        {isOpen && (
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
