import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';

interface TechSupportStaff {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  specialization: string[];
  permissions: TechSupportPermission[];
  status: 'active' | 'inactive' | 'on_call';
  createdAt: string;
  lastLogin?: string;
  ticketsAssigned: number;
  ticketsResolved: number;
  averageResponseTime: string;
}

interface TechSupportPermission {
  id: string;
  name: string;
  description: string;
  category: 'basic' | 'intermediate' | 'advanced' | 'admin';
}

interface TechSupportManagementProps {
  onBack: () => void;
}

const TechSupportManagement: React.FC<TechSupportManagementProps> = ({ onBack }) => {
  const { user: currentUser, hasPermission } = useAuth();
  
  const [techStaff, setTechStaff] = useState<TechSupportStaff[]>([
    {
      id: '1',
      name: 'Alex Chen',
      email: 'alex@company.com',
      phone: '+233-20-123-4567',
      department: 'IT Support',
      specialization: ['POS Systems', 'Database', 'Network'],
      permissions: [
        { id: 'manage_tickets', name: 'Manage Support Tickets', description: 'Create, assign, and resolve support tickets', category: 'basic' },
        { id: 'view_system_logs', name: 'View System Logs', description: 'Access system logs and diagnostics', category: 'intermediate' },
        { id: 'manage_user_accounts', name: 'Manage User Accounts', description: 'Reset passwords and unlock accounts', category: 'intermediate' },
        { id: 'system_maintenance', name: 'System Maintenance', description: 'Perform system maintenance tasks', category: 'advanced' }
      ],
      status: 'active',
      createdAt: '2024-01-08',
      lastLogin: '2024-01-26 08:45',
      ticketsAssigned: 45,
      ticketsResolved: 42,
      averageResponseTime: '15 min'
    },
    {
      id: '2',
      name: 'Maria Garcia',
      email: 'maria@company.com',
      phone: '+233-20-234-5678',
      department: 'Technical Support',
      specialization: ['API', 'Integration', 'Cloud Services'],
      permissions: [
        { id: 'manage_tickets', name: 'Manage Support Tickets', description: 'Create, assign, and resolve support tickets', category: 'basic' },
        { id: 'view_system_logs', name: 'View System Logs', description: 'Access system logs and diagnostics', category: 'intermediate' },
        { id: 'database_backup', name: 'Database Backup', description: 'Create and restore database backups', category: 'advanced' },
        { id: 'manage_api_keys', name: 'Manage API Keys', description: 'Generate and manage API keys', category: 'admin' }
      ],
      status: 'on_call',
      createdAt: '2024-01-12',
      lastLogin: '2024-01-26 10:30',
      ticketsAssigned: 38,
      ticketsResolved: 35,
      averageResponseTime: '12 min'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<TechSupportStaff | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'active' | 'inactive' | 'on_call'>('all');

  // Available tech support permissions
  const availablePermissions: TechSupportPermission[] = [
    { id: 'manage_tickets', name: 'Manage Support Tickets', description: 'Create, assign, and resolve support tickets', category: 'basic' },
    { id: 'view_system_logs', name: 'View System Logs', description: 'Access system logs and diagnostics', category: 'intermediate' },
    { id: 'manage_user_accounts', name: 'Manage User Accounts', description: 'Reset passwords and unlock accounts', category: 'intermediate' },
    { id: 'remote_desktop', name: 'Remote Desktop Support', description: 'Access user systems for remote support', category: 'intermediate' },
    { id: 'system_maintenance', name: 'System Maintenance', description: 'Perform system maintenance tasks', category: 'advanced' },
    { id: 'database_backup', name: 'Database Backup', description: 'Create and restore database backups', category: 'advanced' },
    { id: 'manage_api_keys', name: 'Manage API Keys', description: 'Generate and manage API keys', category: 'admin' },
    { id: 'system_configuration', name: 'System Configuration', description: 'Modify system settings and configurations', category: 'admin' },
    { id: 'user_activity_monitoring', name: 'User Activity Monitoring', description: 'Monitor user activities and access logs', category: 'admin' }
  ];

  const specializations = [
    'POS Systems',
    'Database',
    'Network',
    'API',
    'Integration',
    'Cloud Services',
    'Security',
    'Hardware',
    'Mobile Apps',
    'Web Applications'
  ];

  const departments = [
    'IT Support',
    'Technical Support',
    'System Administration',
    'DevOps',
    'Security Team'
  ];

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    specialization: [] as string[],
    permissions: [] as TechSupportPermission[],
    status: 'active' as 'active' | 'inactive' | 'on_call'
  });

  const filteredStaff = techStaff.filter(staff => {
    const matchesSearch = staff.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         staff.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         staff.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || staff.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const handleAddStaff = () => {
    if (!hasPermission('manage_tech_support')) {
      alert('You do not have permission to manage tech support staff');
      return;
    }

    const newStaff: TechSupportStaff = {
      id: Date.now().toString(),
      ...formData,
      createdAt: new Date().toISOString().split('T')[0],
      ticketsAssigned: 0,
      ticketsResolved: 0,
      averageResponseTime: 'N/A'
    };

    setTechStaff([...techStaff, newStaff]);
    resetForm();
    setShowAddModal(false);
  };

  const handleUpdateStaff = () => {
    if (!hasPermission('manage_tech_support')) {
      alert('You do not have permission to manage tech support staff');
      return;
    }

    setTechStaff(techStaff.map(staff => 
      staff.id === editingStaff?.id ? { ...staff, ...formData } : staff
    ));
    resetForm();
    setEditingStaff(null);
    setShowAddModal(false);
  };

  const handleDeleteStaff = (staffId: string) => {
    if (!hasPermission('manage_tech_support')) {
      alert('You do not have permission to manage tech support staff');
      return;
    }

    if (confirm('Are you sure you want to remove this tech support staff?')) {
      setTechStaff(techStaff.filter(staff => staff.id !== staffId));
    }
  };

  const handleEditStaff = (staff: TechSupportStaff) => {
    setEditingStaff(staff);
    setFormData({
      name: staff.name,
      email: staff.email,
      phone: staff.phone,
      department: staff.department,
      specialization: staff.specialization,
      permissions: staff.permissions,
      status: staff.status
    });
    setShowAddModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      department: '',
      specialization: [],
      permissions: [],
      status: 'active'
    });
  };

  const toggleSpecialization = (spec: string) => {
    setFormData(prev => ({
      ...prev,
      specialization: prev.specialization.includes(spec)
        ? prev.specialization.filter(s => s !== spec)
        : [...prev.specialization, spec]
    }));
  };

  const togglePermission = (permission: TechSupportPermission) => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.some(p => p.id === permission.id)
        ? prev.permissions.filter(p => p.id !== permission.id)
        : [...prev.permissions, permission]
    }));
  };

  const getPermissionCategoryColor = (category: string) => {
    switch (category) {
      case 'basic': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-orange-100 text-orange-800';
      case 'admin': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      case 'on_call': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="tech-support-management">
      <div className="page-header">
        <h1>Tech Support Staff Management</h1>
        <p>Manage technical support staff and their permissions</p>
      </div>

      <div className="tech-support-filters">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search tech support staff..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-controls">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as any)}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="on_call">On Call</option>
          </select>
          {hasPermission('manage_tech_support') && (
            <button 
              className="btn btn-primary" 
              onClick={() => {
                resetForm();
                setEditingStaff(null);
                setShowAddModal(true);
              }}
            >
              Add Tech Support Staff
            </button>
          )}
        </div>
      </div>

      <div className="tech-support-grid">
        {filteredStaff.map(staff => (
          <div key={staff.id} className="tech-support-card">
            <div className="card-header">
              <div className="staff-info">
                <h3>{staff.name}</h3>
                <p className="staff-email">{staff.email}</p>
                <p className="staff-phone">{staff.phone}</p>
              </div>
              <div className="staff-status">
                <span className={`status-badge ${getStatusColor(staff.status)}`}>
                  {staff.status.replace('_', ' ')}
                </span>
              </div>
            </div>
            
            <div className="card-content">
              <div className="staff-details">
                <div className="detail-row">
                  <strong>Department:</strong> {staff.department}
                </div>
                <div className="detail-row">
                  <strong>Specializations:</strong>
                  <div className="specialization-tags">
                    {staff.specialization.map(spec => (
                      <span key={spec} className="spec-tag">{spec}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="permissions-section">
                <h4>Permissions</h4>
                <div className="permissions-list">
                  {staff.permissions.slice(0, 3).map(permission => (
                    <span key={permission.id} className={`permission-badge ${getPermissionCategoryColor(permission.category)}`}>
                      {permission.name}
                    </span>
                  ))}
                  {staff.permissions.length > 3 && (
                    <span className="permission-more">+{staff.permissions.length - 3} more</span>
                  )}
                </div>
              </div>

              <div className="performance-stats">
                <div className="stat-item">
                  <span className="stat-label">Tickets Assigned:</span>
                  <span className="stat-value">{staff.ticketsAssigned}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Tickets Resolved:</span>
                  <span className="stat-value">{staff.ticketsResolved}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Avg Response:</span>
                  <span className="stat-value">{staff.averageResponseTime}</span>
                </div>
              </div>
            </div>

            <div className="card-actions">
              {hasPermission('manage_tech_support') && (
                <>
                  <button 
                    className="btn-edit"
                    onClick={() => handleEditStaff(staff)}
                  >
                    Edit
                  </button>
                  <button 
                    className="btn-delete"
                    onClick={() => handleDeleteStaff(staff.id)}
                  >
                    Remove
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Tech Support Staff Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{editingStaff ? 'Edit Tech Support Staff' : 'Add New Tech Support Staff'}</h2>
              <button 
                className="modal-close"
                onClick={() => {
                  setShowAddModal(false);
                  setEditingStaff(null);
                }}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label>Full Name</label>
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
                  <label>Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Department</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                    className="form-select"
                  >
                    <option value="">Select Department</option>
                    {departments.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Specializations</label>
                <div className="specialization-grid">
                  {specializations.map(spec => (
                    <label key={spec} className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={formData.specialization.includes(spec)}
                        onChange={() => toggleSpecialization(spec)}
                      />
                      {spec}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Permissions</label>
                <div className="permissions-grid">
                  {availablePermissions.map(permission => (
                    <label key={permission.id} className="permission-checkbox">
                      <input
                        type="checkbox"
                        checked={formData.permissions.some(p => p.id === permission.id)}
                        onChange={() => togglePermission(permission)}
                      />
                      <div>
                        <strong>{permission.name}</strong>
                        <small>{permission.description}</small>
                        <span className={`permission-category ${getPermissionCategoryColor(permission.category)}`}>
                          {permission.category}
                        </span>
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
                  <option value="on_call">On Call</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setShowAddModal(false);
                  setEditingStaff(null);
                }}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={editingStaff ? handleUpdateStaff : handleAddStaff}
              >
                {editingStaff ? 'Update Staff' : 'Add Staff'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TechSupportManagement;
