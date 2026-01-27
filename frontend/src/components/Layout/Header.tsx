import React from 'react';

interface HeaderProps {
  title: string;
  toggleSidebar: () => void;
  onBack?: () => void;
}

const Header: React.FC<HeaderProps> = ({ title, toggleSidebar, onBack }) => {
  return (
    <header className="dashboard-header">
      <div className="header-left">
        {onBack && (
          <button className="back-btn" onClick={onBack}>
            ← Back
          </button>
        )}
        <button className="mobile-menu-toggle" onClick={toggleSidebar}>
          ☰
        </button>
        <h1 className="page-title">{title}</h1>
      </div>
      
      <div className="header-right">
        <div className="search-bar">
          <input type="text" placeholder="Search..." className="search-input" />
          <button className="search-btn">🔍</button>
        </div>
        
        <div className="header-actions">
          <button className="notification-btn">
            🔔
            <span className="notification-badge">3</span>
          </button>
          
          <div className="user-menu">
            <div className="user-avatar-small">JD</div>
            <div className="user-dropdown">
              <div className="user-info-header">
                <div className="user-name">John Doe</div>
                <div className="user-email">john@company.com</div>
              </div>
              <div className="dropdown-divider"></div>
              <a href="/profile" className="dropdown-item">Profile</a>
              <a href="/settings" className="dropdown-item">Settings</a>
              <a href="/logout" className="dropdown-item logout">Logout</a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
