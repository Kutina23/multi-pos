import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'staff' | 'tenant_admin' | 'tech_support';
  permissions: string[];
  storeId?: string;
  status: 'active' | 'inactive';
  createdAt: string;
  lastLogin?: string;
}

interface UserManagementProps {
  onBack: () => void;
}

const UserManagement: React.FC<UserManagementProps> = ({ onBack }) => {
  const { user: currentUser, hasPermission } = useAuth();
  const [users, setUsers] = useState<User[]>([
    {
      id: '1',
      name: 'John Smith',
      email: 'john@company.com',
      role: 'staff',
      permissions: ['manage_products', 'manage_customers', 'manage_sales'],
      storeId: 'store-1',
      status: 'active',
      createdAt: '2024-01-15',
      lastLogin: '2024-01-26 09:30'
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      email: 'sarah@company.com',
      role: 'staff',
      permissions: ['manage_products', 'view_reports'],
      storeId: 'store-2',
      status: 'active',
      createdAt: '2024-01-10',
      lastLogin: '2024-01-25 14:20'
    },
    {
      id: '3',
      name: 'Mike Wilson',
      email: 'mike@company.com',
      role: 'staff',
      permissions: ['manage_customers', 'manage_sales'],
      storeId: 'store-1',
      status: 'inactive',
      createdAt: '2024-01-05',
      lastLogin: '2024-01-20 11:15'
    },
    {
      id: '4',
      name: 'Alex Chen',
      email: 'alex@company.com',
      role: 'tech_support',
      permissions: ['manage_tech_support', 'view_system_logs', 'manage_user_accounts', 'system_maintenance'],
      storeId: 'all',
      status: 'active',
      createdAt: '2024-01-08',
      lastLogin: '2024-01-26 08:45'
    },
    {
      id: '5',
      name: 'Maria Garcia',
      email: 'maria@company.com',
      role: 'tech_support',
      permissions: ['manage_tech_support', 'view_system_logs', 'database_backup', 'manage_api_keys'],
      storeId: 'all',
      status: 'active',
      createdAt: '2024-01-12',
      lastLogin: '2024-01-26 10:30'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState<'all' | 'staff' | 'tenant_admin' | 'tech_support'>('all');

  // Available permissions for assignment
  const availablePermissions = [
    { id: 'manage_products', name: 'Manage Products', description: 'Add, edit, and delete products' },
    { id: 'manage_customers', name: 'Manage Customers', description: 'Add, edit, and delete customers' },
    { id: 'manage_sales', name: 'Manage Sales', description: 'Process sales transactions' },
    { id: 'manage_returns', name: 'Manage Returns', description: 'Process sales returns' },
    { id: 'view_reports', name: 'View Reports', description: 'View sales and inventory reports' },
    { id: 'manage_suppliers', name: 'Manage Suppliers', description: 'Add, edit, and delete suppliers' },
    { id: 'manage_tech_support', name: 'Manage Tech Support', description: 'Handle technical support tickets and issues' },
    { id: 'view_system_logs', name: 'View System Logs', description: 'Access system logs and diagnostics' },
    { id: 'manage_user_accounts', name: 'Manage User Accounts', description: 'Reset passwords and unlock accounts' },
    { id: 'system_maintenance', name: 'System Maintenance', description: 'Perform system maintenance tasks' },
    { id: 'manage_api_keys', name: 'Manage API Keys', description: 'Generate and manage API keys' },
    { id: 'database_backup', name: 'Database Backup', description: 'Create and restore database backups' }
  ];

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'staff' as 'staff' | 'tenant_admin' | 'tech_support',
    permissions: [] as string[],
    storeId: '',
    status: 'active' as 'active' | 'inactive'
  });

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = selectedRole === 'all' || user.role === selectedRole;
    return matchesSearch && matchesRole;
  });

  const handleAddUser = () => {
    if (!hasPermission('manage_users')) {
      alert('You do not have permission to manage users');
      return;
    }

    const newUser: User = {
      id: Date.now().toString(),
      ...formData,
      createdAt: new Date().toISOString().split('T')[0]
    };

    setUsers([...users, newUser]);
    resetForm();
    setShowAddModal(false);
  };

  const handleUpdateUser = () => {
    if (!hasPermission('manage_users')) {
      alert('You do not have permission to manage users');
      return;
    }

    setUsers(users.map(user => 
      user.id === editingUser?.id ? { ...user, ...formData } : user
    ));
    resetForm();
    setEditingUser(null);
    setShowAddModal(false);
  };

  const handleDeleteUser = (userId: string) => {
    if (!hasPermission('manage_users')) {
      alert('You do not have permission to manage users');
      return;
    }

    if (confirm('Are you sure you want to delete this user?')) {
      setUsers(users.filter(user => user.id !== userId));
    }
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      permissions: user.permissions,
      storeId: user.storeId || '',
      status: user.status
    });
    setShowAddModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      role: 'staff',
      permissions: [],
      storeId: '',
      status: 'active'
    });
  };

  const togglePermission = (permissionId: string) => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permissionId)
        ? prev.permissions.filter(p => p !== permissionId)
        : [...prev.permissions, permissionId]
    }));
  };

  return (
    <div className="user-management">
      <div className="user-filters">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-controls">
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as any)}
            className="filter-select"
          >
            <option value="all">All Roles</option>
            <option value="staff">Staff</option>
            <option value="tech_support">Tech Support</option>
            <option value="tenant_admin">Tenant Admin</option>
          </select>
          {hasPermission('manage_users') && (
            <button 
              className="btn btn-primary" 
              onClick={() => {
                resetForm();
                setEditingUser(null);
                setShowAddModal(true);
              }}
            >
              Add User
            </button>
          )}
        </div>
      </div>

      <div className="user-table-container">
        <table className="user-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Permissions</th>
              <th>Store</th>
              <th>Status</th>
              <th>Last Login</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map(user => (
              <tr key={user.id}>
                <td>
                  <div className="user-name-cell">
                    <strong>{user.name}</strong>
                  </div>
                </td>
                <td>{user.email}</td>
                <td>
                  <span className={`status-badge ${user.role}`}>
                    {user.role.replace('_', ' ')}
                  </span>
                </td>
                <td>
                  <div className="permissions-cell">
                    {user.permissions.slice(0, 2).map(permission => (
                      <span key={permission} className="permission-tag">
                        {permission.replace('_', ' ')}
                      </span>
                    ))}
                    {user.permissions.length > 2 && (
                      <span className="permission-more">+{user.permissions.length - 2}</span>
                    )}
                  </div>
                </td>
                <td>{user.storeId || 'All Stores'}</td>
                <td>
                  <span className={`status-badge ${user.status}`}>
                    {user.status}
                  </span>
                </td>
                <td>{user.lastLogin || 'Never'}</td>
                <td>
                  <div className="action-buttons">
                    {hasPermission('manage_users') && (
                      <>
                        <button 
                          className="btn-edit"
                          onClick={() => handleEditUser(user)}
                        >
                          Edit
                        </button>
                        <button 
                          className="btn-delete"
                          onClick={() => handleDeleteUser(user.id)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit User Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{editingUser ? 'Edit User' : 'Add New User'}</h2>
              <button 
                className="modal-close"
                onClick={() => {
                  setShowAddModal(false);
                  setEditingUser(null);
                }}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value as any})}
                  className="form-select"
                >
                  <option value="staff">Staff</option>
                  <option value="tech_support">Tech Support</option>
                  {(currentUser?.role === 'tenant_admin' || currentUser?.role === 'super_admin') && (
                    <option value="tenant_admin">Tenant Admin</option>
                  )}
                </select>
              </div>
              <div className="form-group">
                <label>Permissions</label>
                <div className="permissions-grid">
                  {availablePermissions.map(permission => (
                    <label key={permission.id} className="permission-checkbox">
                      <input
                        type="checkbox"
                        checked={formData.permissions.includes(permission.id)}
                        onChange={() => togglePermission(permission.id)}
                      />
                      <div>
                        <strong>{permission.name}</strong>
                        <small>{permission.description}</small>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value as any})}
                  className="form-select"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setShowAddModal(false);
                  setEditingUser(null);
                }}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={editingUser ? handleUpdateUser : handleAddUser}
              >
                {editingUser ? 'Update User' : 'Add User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
