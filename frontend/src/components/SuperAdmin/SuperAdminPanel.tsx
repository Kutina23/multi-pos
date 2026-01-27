import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';

interface Tenant {
  id: string;
  name: string;
  domain: string;
  status: 'active' | 'suspended' | 'trial';
  plan: 'basic' | 'professional' | 'enterprise';
  createdAt: string;
  expiresAt: string;
  users: number;
  stores: number;
  products: number;
  revenue: number;
  lastActive: string;
  settings: {
    currency: string;
    timezone: string;
    taxRate: number;
  };
}

interface SystemMetrics {
  totalTenants: number;
  activeTenants: number;
  totalUsers: number;
  totalStores: number;
  totalProducts: number;
  totalRevenue: number;
  systemUptime: string;
  serverLoad: number;
  databaseSize: string;
  recentSignups: number;
}

interface ActivityLog {
  id: string;
  timestamp: string;
  type: 'tenant_created' | 'user_login' | 'system_alert' | 'error' | 'warning';
  message: string;
  tenantId?: string;
  userId?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

interface SuperAdminPanelProps {
  onBack: () => void;
}

const SuperAdminPanel: React.FC<SuperAdminPanelProps> = ({ onBack }) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'tenants' | 'users' | 'analytics' | 'settings' | 'logs'>('overview');
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [systemMetrics, setSystemMetrics] = useState<SystemMetrics | null>(null);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended' | 'trial'>('all');
  const [planFilter, setPlanFilter] = useState<'all' | 'basic' | 'professional' | 'enterprise'>('all');

  useEffect(() => {
    if (user?.role !== 'super_admin') {
      return;
    }
    loadSuperAdminData();
  }, [user]);

  const loadSuperAdminData = async () => {
    setIsLoading(true);
    try {
      // Mock data - in real app, this would come from API
      await new Promise(resolve => setTimeout(resolve, 1000));

      const mockTenants: Tenant[] = [
        {
          id: 'tenant-1',
          name: 'Demo Business Inc.',
          domain: 'demo-business',
          status: 'active',
          plan: 'professional',
          createdAt: '2023-01-15',
          expiresAt: '2024-12-31',
          users: 12,
          stores: 3,
          products: 245,
          revenue: 45678.90,
          lastActive: '2024-01-21T10:30:00Z',
          settings: {
            currency: 'USD',
            timezone: 'America/New_York',
            taxRate: 8.5
          }
        },
        {
          id: 'tenant-2',
          name: 'Retail Store LLC',
          domain: 'retail-store',
          status: 'active',
          plan: 'enterprise',
          createdAt: '2023-03-20',
          expiresAt: '2024-12-31',
          users: 25,
          stores: 8,
          products: 1234,
          revenue: 123456.78,
          lastActive: '2024-01-21T09:15:00Z',
          settings: {
            currency: 'USD',
            timezone: 'America/Los_Angeles',
            taxRate: 9.5
          }
        },
        {
          id: 'tenant-3',
          name: 'Startup Co',
          domain: 'startup-co',
          status: 'trial',
          plan: 'basic',
          createdAt: '2024-01-10',
          expiresAt: '2024-02-10',
          users: 3,
          stores: 1,
          products: 45,
          revenue: 2345.67,
          lastActive: '2024-01-20T16:45:00Z',
          settings: {
            currency: 'USD',
            timezone: 'America/Chicago',
            taxRate: 7.5
          }
        },
        {
          id: 'tenant-4',
          name: 'Suspended Business',
          domain: 'suspended-biz',
          status: 'suspended',
          plan: 'basic',
          createdAt: '2023-06-15',
          expiresAt: '2024-06-15',
          users: 5,
          stores: 2,
          products: 78,
          revenue: 8901.23,
          lastActive: '2024-01-05T14:20:00Z',
          settings: {
            currency: 'USD',
            timezone: 'America/Denver',
            taxRate: 6.5
          }
        }
      ];

      const mockSystemMetrics: SystemMetrics = {
        totalTenants: mockTenants.length,
        activeTenants: mockTenants.filter(t => t.status === 'active').length,
        totalUsers: mockTenants.reduce((sum, t) => sum + t.users, 0),
        totalStores: mockTenants.reduce((sum, t) => sum + t.stores, 0),
        totalProducts: mockTenants.reduce((sum, t) => sum + t.products, 0),
        totalRevenue: mockTenants.reduce((sum, t) => sum + t.revenue, 0),
        systemUptime: '99.9%',
        serverLoad: 45.2,
        databaseSize: '2.3 GB',
        recentSignups: 12
      };

      const mockActivityLogs: ActivityLog[] = [
        {
          id: 'log-1',
          timestamp: '2024-01-21T10:30:00Z',
          type: 'tenant_created',
          message: 'New tenant "Startup Co" created',
          tenantId: 'tenant-3',
          severity: 'low'
        },
        {
          id: 'log-2',
          timestamp: '2024-01-21T09:15:00Z',
          type: 'user_login',
          message: 'Admin user logged in to Retail Store LLC',
          tenantId: 'tenant-2',
          userId: 'user-123',
          severity: 'low'
        },
        {
          id: 'log-3',
          timestamp: '2024-01-21T08:45:00Z',
          type: 'system_alert',
          message: 'High server load detected on database server',
          severity: 'medium'
        },
        {
          id: 'log-4',
          timestamp: '2024-01-21T07:30:00Z',
          type: 'error',
          message: 'Payment gateway timeout for tenant Demo Business Inc.',
          tenantId: 'tenant-1',
          severity: 'high'
        },
        {
          id: 'log-5',
          timestamp: '2024-01-21T06:15:00Z',
          type: 'warning',
          message: 'Tenant Suspended Business approaching storage limit',
          tenantId: 'tenant-4',
          severity: 'medium'
        }
      ];

      setTenants(mockTenants);
      setSystemMetrics(mockSystemMetrics);
      setActivityLogs(mockActivityLogs);
    } catch (error) {
      console.error('Failed to load super admin data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTenants = tenants.filter(tenant => {
    const matchesSearch = tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tenant.domain.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || tenant.status === statusFilter;
    const matchesPlan = planFilter === 'all' || tenant.plan === planFilter;
    return matchesSearch && matchesStatus && matchesPlan;
  });

  const handleTenantAction = async (tenantId: string, action: 'suspend' | 'activate' | 'delete') => {
    const confirmMessage = {
      suspend: 'Are you sure you want to suspend this tenant?',
      activate: 'Are you sure you want to activate this tenant?',
      delete: 'Are you sure you want to delete this tenant? This action cannot be undone.'
    };

    if (!confirm(confirmMessage[action])) {
      return;
    }

    try {
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 500));

      setTenants(prev => prev.map(tenant => {
        if (tenant.id === tenantId) {
          if (action === 'delete') {
            return null;
          }
          return {
            ...tenant,
            status: action === 'suspend' ? 'suspended' : 'active'
          };
        }
        return tenant;
      }).filter(Boolean) as Tenant[]);

      alert(`Tenant ${action}d successfully`);
    } catch (error) {
      alert(`Failed to ${action} tenant`);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getSeverityColor = (severity: ActivityLog['severity']) => {
    switch (severity) {
      case 'critical': return '#dc2626';
      case 'high': return '#ea580c';
      case 'medium': return '#d97706';
      case 'low': return '#65a30d';
      default: return '#6b7280';
    }
  };

  const getStatusBadge = (status: Tenant['status']) => {
    const colors = {
      active: 'bg-green-100 text-green-800',
      suspended: 'bg-red-100 text-red-800',
      trial: 'bg-yellow-100 text-yellow-800'
    };
    return colors[status];
  };

  const getPlanBadge = (plan: Tenant['plan']) => {
    const colors = {
      basic: 'bg-gray-100 text-gray-800',
      professional: 'bg-blue-100 text-blue-800',
      enterprise: 'bg-purple-100 text-purple-800'
    };
    return colors[plan];
  };

  if (user?.role !== 'super_admin') {
    return (
      <div className="access-denied">
        <h2>Access Denied</h2>
        <p>You don't have permission to access the Super Admin Panel.</p>
        <button className="btn btn-primary" onClick={onBack}>Go Back</button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="loading-state">
        <div className="spinner"></div>
        <p>Loading Super Admin Panel...</p>
      </div>
    );
  }

  return (
    <div className="super-admin-panel">
      <div className="panel-header">
        <div className="header-content">
          <h1>Super Admin Panel</h1>
          <div className="header-info">
            <span>Platform Management</span>
            <span>{new Date().toLocaleDateString()}</span>
          </div>
        </div>
        <button className="btn btn-outline" onClick={onBack}>
          Back to Dashboard
        </button>
      </div>

      <div className="panel-tabs">
        {[
          { id: 'overview', label: 'Overview', icon: '📊' },
          { id: 'tenants', label: 'Tenants', icon: '🏢' },
          { id: 'users', label: 'Users', icon: '👥' },
          { id: 'analytics', label: 'Analytics', icon: '📈' },
          { id: 'settings', label: 'Settings', icon: '⚙️' },
          { id: 'logs', label: 'Activity Logs', icon: '📝' }
        ].map(tab => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id as any)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="panel-content">
        {activeTab === 'overview' && systemMetrics && (
          <div className="overview-tab">
            <div className="metrics-grid">
              <div className="metric-card">
                <div className="metric-header">
                  <span className="metric-icon">🏢</span>
                  <span className="metric-title">Total Tenants</span>
                </div>
                <div className="metric-value">{systemMetrics.totalTenants}</div>
                <div className="metric-subtitle">
                  {systemMetrics.activeTenants} active
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-header">
                  <span className="metric-icon">👥</span>
                  <span className="metric-title">Total Users</span>
                </div>
                <div className="metric-value">{systemMetrics.totalUsers.toLocaleString()}</div>
                <div className="metric-subtitle">
                  Across all tenants
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-header">
                  <span className="metric-icon">🏪</span>
                  <span className="metric-title">Total Stores</span>
                </div>
                <div className="metric-value">{systemMetrics.totalStores.toLocaleString()}</div>
                <div className="metric-subtitle">
                  Active locations
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-header">
                  <span className="metric-icon">📦</span>
                  <span className="metric-title">Total Products</span>
                </div>
                <div className="metric-value">{systemMetrics.totalProducts.toLocaleString()}</div>
                <div className="metric-subtitle">
                  In catalog
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-header">
                  <span className="metric-icon">💰</span>
                  <span className="metric-title">Total Revenue</span>
                </div>
                <div className="metric-value">{formatCurrency(systemMetrics.totalRevenue)}</div>
                <div className="metric-subtitle">
                  All time
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-header">
                  <span className="metric-icon">⚡</span>
                  <span className="metric-title">System Uptime</span>
                </div>
                <div className="metric-value">{systemMetrics.systemUptime}</div>
                <div className="metric-subtitle">
                  Last 30 days
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-header">
                  <span className="metric-icon">🖥️</span>
                  <span className="metric-title">Server Load</span>
                </div>
                <div className="metric-value">{systemMetrics.serverLoad}%</div>
                <div className="metric-subtitle">
                  Current usage
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-header">
                  <span className="metric-icon">💾</span>
                  <span className="metric-title">Database Size</span>
                </div>
                <div className="metric-value">{systemMetrics.databaseSize}</div>
                <div className="metric-subtitle">
                  Total storage
                </div>
              </div>
            </div>

            <div className="recent-activity">
              <h3>Recent Activity</h3>
              <div className="activity-list">
                {activityLogs.slice(0, 5).map(log => (
                  <div key={log.id} className="activity-item">
                    <div 
                      className="activity-severity"
                      style={{ backgroundColor: getSeverityColor(log.severity) }}
                    ></div>
                    <div className="activity-content">
                      <div className="activity-message">{log.message}</div>
                      <div className="activity-meta">
                        <span className="activity-type">{log.type.replace('_', ' ')}</span>
                        <span className="activity-time">
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tenants' && (
          <div className="tenants-tab">
            <div className="tenants-header">
              <h2>Tenant Management</h2>
              <div className="tenants-filters">
                <input
                  type="text"
                  placeholder="Search tenants..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="filter-select"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="trial">Trial</option>
                </select>
                <select
                  value={planFilter}
                  onChange={(e) => setPlanFilter(e.target.value as any)}
                  className="filter-select"
                >
                  <option value="all">All Plans</option>
                  <option value="basic">Basic</option>
                  <option value="professional">Professional</option>
                  <option value="enterprise">Enterprise</option>
                </select>
                <button className="btn btn-primary">
                  + Add Tenant
                </button>
              </div>
            </div>

            <div className="tenants-table">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Tenant</th>
                    <th>Status</th>
                    <th>Plan</th>
                    <th>Users</th>
                    <th>Stores</th>
                    <th>Products</th>
                    <th>Revenue</th>
                    <th>Created</th>
                    <th>Last Active</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTenants.map(tenant => (
                    <tr key={tenant.id}>
                      <td>
                        <div className="tenant-info">
                          <strong>{tenant.name}</strong>
                          <span className="tenant-domain">{tenant.domain}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge ${getStatusBadge(tenant.status)}`}>
                          {tenant.status}
                        </span>
                      </td>
                      <td>
                        <span className={`plan-badge ${getPlanBadge(tenant.plan)}`}>
                          {tenant.plan}
                        </span>
                      </td>
                      <td>{tenant.users}</td>
                      <td>{tenant.stores}</td>
                      <td>{tenant.products}</td>
                      <td>{formatCurrency(tenant.revenue)}</td>
                      <td>{formatDate(tenant.createdAt)}</td>
                      <td>{formatDate(tenant.lastActive)}</td>
                      <td>
                        <div className="tenant-actions">
                          <button className="btn btn-small btn-outline">
                            View
                          </button>
                          {tenant.status === 'active' ? (
                            <button 
                              className="btn btn-small btn-warning"
                              onClick={() => handleTenantAction(tenant.id, 'suspend')}
                            >
                              Suspend
                            </button>
                          ) : (
                            <button 
                              className="btn btn-small btn-success"
                              onClick={() => handleTenantAction(tenant.id, 'activate')}
                            >
                              Activate
                            </button>
                          )}
                          <button 
                            className="btn btn-small btn-error"
                            onClick={() => handleTenantAction(tenant.id, 'delete')}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="users-tab">
            <h2>User Management</h2>
            <p>Global user management across all tenants</p>
            <div className="coming-soon">
              <p>User management features coming soon...</p>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="analytics-tab">
            <h2>Platform Analytics</h2>
            <p>Comprehensive analytics for the entire platform</p>
            <div className="coming-soon">
              <p>Advanced analytics features coming soon...</p>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="settings-tab">
            <h2>Platform Settings</h2>
            <p>System-wide configuration and settings</p>
            <div className="coming-soon">
              <p>Platform settings features coming soon...</p>
            </div>
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="logs-tab">
            <div className="logs-header">
              <h2>Activity Logs</h2>
              <div className="logs-filters">
                <select className="filter-select">
                  <option value="all">All Types</option>
                  <option value="tenant_created">Tenant Created</option>
                  <option value="user_login">User Login</option>
                  <option value="system_alert">System Alert</option>
                  <option value="error">Error</option>
                  <option value="warning">Warning</option>
                </select>
                <select className="filter-select">
                  <option value="all">All Severities</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>

            <div className="logs-container">
              {activityLogs.map(log => (
                <div key={log.id} className="log-item">
                  <div 
                    className="log-severity"
                    style={{ backgroundColor: getSeverityColor(log.severity) }}
                  ></div>
                  <div className="log-content">
                    <div className="log-header">
                      <span className="log-type">{log.type.replace('_', ' ')}</span>
                      <span className="log-severity-label">{log.severity.toUpperCase()}</span>
                      <span className="log-timestamp">
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <div className="log-message">{log.message}</div>
                    {log.tenantId && (
                      <div className="log-meta">
                        <span>Tenant ID: {log.tenantId}</span>
                        {log.userId && <span>User ID: {log.userId}</span>}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SuperAdminPanel;
