import React, { useState } from 'react';

interface Tenant {
  id: string;
  name: string;
  domain: string;
  subdomain: string;
  industry: string;
  size: 'small' | 'medium' | 'large' | 'enterprise';
  status: 'active' | 'inactive' | 'suspended' | 'trial';
  plan: 'basic' | 'professional' | 'enterprise' | 'custom';
  maxUsers: number;
  currentUsers: number;
  maxProducts: number;
  currentProducts: number;
  maxStores: number;
  currentStores: number;
  storageLimit: number; // in GB
  storageUsed: number; // in GB
  billingCycle: 'monthly' | 'yearly';
  nextBillingDate: string;
  monthlyRevenue: number;
  totalRevenue: number;
  createdAt: string;
  updatedAt: string;
  contactPerson: {
    name: string;
    email: string;
    phone: string;
  };
  address: {
    street: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
  };
  settings: {
    allowMultiStore: boolean;
    allowInventory: boolean;
    allowReporting: boolean;
    allowAPI: boolean;
  };
}

interface TenantManagementProps {
  onBack: () => void;
}

const TenantManagement: React.FC<TenantManagementProps> = ({ onBack }) => {
  const [tenants, setTenants] = useState<Tenant[]>([
    {
      id: '1',
      name: 'Retail Store Inc',
      domain: 'retailstore.com',
      subdomain: 'retailstore',
      industry: 'Retail',
      size: 'medium',
      status: 'active',
      plan: 'professional',
      maxUsers: 50,
      currentUsers: 32,
      maxProducts: 10000,
      currentProducts: 8456,
      maxStores: 5,
      currentStores: 2,
      storageLimit: 100,
      storageUsed: 67,
      billingCycle: 'monthly',
      nextBillingDate: '2024-02-15',
      monthlyRevenue: 299.00,
      totalRevenue: 3588.00,
      createdAt: '2023-01-15',
      updatedAt: '2024-01-20',
      contactPerson: {
        name: 'John Manager',
        email: 'john@retailstore.com',
        phone: '+1-555-0101'
      },
      address: {
        street: '123 Business Ave',
        city: 'New York',
        state: 'NY',
        country: 'USA',
        zipCode: '10001'
      },
      settings: {
        allowMultiStore: true,
        allowInventory: true,
        allowReporting: true,
        allowAPI: false
      }
    },
    {
      id: '2',
      name: 'Tech Gadgets Ltd',
      domain: 'techgadgets.io',
      subdomain: 'techgadgets',
      industry: 'Electronics',
      size: 'small',
      status: 'active',
      plan: 'basic',
      maxUsers: 10,
      currentUsers: 7,
      maxProducts: 1000,
      currentProducts: 234,
      maxStores: 1,
      currentStores: 1,
      storageLimit: 25,
      storageUsed: 12,
      billingCycle: 'yearly',
      nextBillingDate: '2024-12-01',
      monthlyRevenue: 49.00,
      totalRevenue: 588.00,
      createdAt: '2023-06-10',
      updatedAt: '2024-01-18',
      contactPerson: {
        name: 'Sarah Tech',
        email: 'sarah@techgadgets.io',
        phone: '+1-555-0102'
      },
      address: {
        street: '456 Innovation Drive',
        city: 'San Francisco',
        state: 'CA',
        country: 'USA',
        zipCode: '94102'
      },
      settings: {
        allowMultiStore: false,
        allowInventory: true,
        allowReporting: true,
        allowAPI: false
      }
    },
    {
      id: '3',
      name: 'Fashion Empire',
      domain: 'fashionempire.com',
      subdomain: 'fashion',
      industry: 'Fashion',
      size: 'large',
      status: 'trial',
      plan: 'enterprise',
      maxUsers: 200,
      currentUsers: 45,
      maxProducts: 50000,
      currentProducts: 12456,
      maxStores: 10,
      currentStores: 0,
      storageLimit: 500,
      storageUsed: 234,
      billingCycle: 'monthly',
      nextBillingDate: '2024-02-01',
      monthlyRevenue: 0.00,
      totalRevenue: 0.00,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-20',
      contactPerson: {
        name: 'Mike Fashion',
        email: 'mike@fashionempire.com',
        phone: '+1-555-0103'
      },
      address: {
        street: '789 Style Boulevard',
        city: 'Los Angeles',
        state: 'CA',
        country: 'USA',
        zipCode: '90001'
      },
      settings: {
        allowMultiStore: true,
        allowInventory: true,
        allowReporting: true,
        allowAPI: true
      }
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedPlan, setSelectedPlan] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [formData, setFormData] = useState<Partial<Tenant>>({
    name: '',
    domain: '',
    subdomain: '',
    industry: '',
    size: 'small',
    status: 'trial',
    plan: 'basic',
    maxUsers: 10,
    maxProducts: 1000,
    maxStores: 1,
    storageLimit: 25,
    billingCycle: 'monthly',
    contactPerson: {
      name: '',
      email: '',
      phone: ''
    },
    address: {
      street: '',
      city: '',
      state: '',
      country: 'USA',
      zipCode: ''
    },
    settings: {
      allowMultiStore: false,
      allowInventory: true,
      allowReporting: false,
      allowAPI: false
    }
  });

  const statuses = ['all', 'active', 'inactive', 'suspended', 'trial'];
  const plans = ['all', 'basic', 'professional', 'enterprise', 'custom'];
  const sizes = ['small', 'medium', 'large', 'enterprise'];
  const industries = ['Retail', 'Electronics', 'Fashion', 'Food & Beverage', 'Healthcare', 'Other'];

  const filteredTenants = tenants.filter(tenant => {
    const matchesSearch = 
      tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tenant.domain.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tenant.subdomain.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tenant.contactPerson.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || tenant.status === selectedStatus;
    const matchesPlan = selectedPlan === 'all' || tenant.plan === selectedPlan;
    return matchesSearch && matchesStatus && matchesPlan;
  });

  const handleAddTenant = () => {
    if (!formData.name || !formData.domain || !formData.subdomain) {
      alert('Please fill in all required fields');
      return;
    }

    const newTenant: Tenant = {
      id: Date.now().toString(),
      name: formData.name || '',
      domain: formData.domain || '',
      subdomain: formData.subdomain || '',
      industry: formData.industry || '',
      size: formData.size as 'small' | 'medium' | 'large' | 'enterprise' || 'small',
      status: formData.status as 'active' | 'inactive' | 'suspended' | 'trial' || 'trial',
      plan: formData.plan as 'basic' | 'professional' | 'enterprise' | 'custom' || 'basic',
      maxUsers: formData.maxUsers || 10,
      currentUsers: 0,
      maxProducts: formData.maxProducts || 1000,
      currentProducts: 0,
      maxStores: formData.maxStores || 1,
      currentStores: 0,
      storageLimit: formData.storageLimit || 25,
      storageUsed: 0,
      billingCycle: formData.billingCycle as 'monthly' | 'yearly' || 'monthly',
      nextBillingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      monthlyRevenue: formData.plan === 'basic' ? 49 : formData.plan === 'professional' ? 299 : formData.plan === 'enterprise' ? 999 : 0,
      totalRevenue: 0,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      contactPerson: formData.contactPerson || {
        name: '',
        email: '',
        phone: ''
      },
      address: formData.address || {
        street: '',
        city: '',
        state: '',
        country: 'GH',
        zipCode: ''
      },
      settings: formData.settings || {
        allowMultiStore: false,
        allowInventory: true,
        allowReporting: false,
        allowAPI: false
      }
    };

    setTenants([...tenants, newTenant]);
    setShowAddModal(false);
    resetForm();
    alert('Tenant added successfully!');
  };

  const handleEditTenant = (tenant: Tenant) => {
    setEditingTenant(tenant);
    setFormData(tenant);
    setShowAddModal(true);
  };

  const handleUpdateTenant = () => {
    if (!editingTenant || !formData.name || !formData.domain || !formData.subdomain) {
      alert('Please fill in all required fields');
      return;
    }

    const updatedTenants = tenants.map(t =>
      t.id === editingTenant.id
        ? {
            ...t,
            ...formData,
            updatedAt: new Date().toISOString().split('T')[0]
          }
        : t
    );

    setTenants(updatedTenants);
    setShowAddModal(false);
    setEditingTenant(null);
    resetForm();
    alert('Tenant updated successfully!');
  };

  const handleDeleteTenant = (id: string) => {
    if (confirm('Are you sure you want to delete this tenant? This action cannot be undone.')) {
      setTenants(tenants.filter(t => t.id !== id));
      alert('Tenant deleted successfully!');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      domain: '',
      subdomain: '',
      industry: '',
      size: 'small',
      status: 'trial',
      plan: 'basic',
      maxUsers: 10,
      maxProducts: 1000,
      storageLimit: 25,
      billingCycle: 'monthly',
      contactPerson: {
        name: '',
        email: '',
        phone: ''
      },
      address: {
        street: '',
        city: '',
        state: '',
        country: 'GH',
        zipCode: ''
      },
      settings: {
        allowMultiStore: false,
        allowInventory: true,
        allowReporting: false,
        allowAPI: false
      }
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { color: '#27ae60', bg: '#d4edda' },
      inactive: { color: '#6c757d', bg: '#e9ecef' },
      suspended: { color: '#dc3545', bg: '#f8d7da' },
      trial: { color: '#ffc107', bg: '#fff3cd' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.active;
    
    return {
      color: config.color,
      bg: config.bg,
      text: status.charAt(0).toUpperCase() + status.slice(1)
    };
  };

  const getPlanBadge = (plan: string) => {
    const planConfig = {
      basic: { color: '#6c757d', bg: '#e9ecef' },
      professional: { color: '#4facfe', bg: '#e3f2fd' },
      enterprise: { color: '#6f42c1', bg: '#f3e5f5' },
      custom: { color: '#fd7e14', bg: '#fff3cd' }
    };
    
    const config = planConfig[plan as keyof typeof planConfig] || planConfig.basic;
    
    return {
      color: config.color,
      bg: config.bg,
      text: plan.charAt(0).toUpperCase() + plan.slice(1)
    };
  };

  const calculateUsagePercentage = (used: number, total: number) => {
    return Math.round((used / total) * 100);
  };

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return '#e74c3c';
    if (percentage >= 75) return '#f39c12';
    return '#27ae60';
  };

  return (
    <div className="tenant-management">
      <div className="tenant-filters">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search tenants..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-controls">
          <select
            className="filter-select"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            {statuses.map(status => (
              <option key={status} value={status}>
                {status === 'all' ? 'All Statuses' : status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
          <select
            className="filter-select"
            value={selectedPlan}
            onChange={(e) => setSelectedPlan(e.target.value)}
          >
            {plans.map(plan => (
              <option key={plan} value={plan}>
                {plan === 'all' ? 'All Plans' : plan.charAt(0).toUpperCase() + plan.slice(1)}
              </option>
            ))}
          </select>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            + Add Tenant
          </button>
        </div>
      </div>

      <div className="tenant-stats">
        <div className="stat-card">
          <div className="stat-value">{tenants.length}</div>
          <div className="stat-label">Total Tenants</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{tenants.filter(t => t.status === 'active').length}</div>
          <div className="stat-label">Active</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{tenants.filter(t => t.status === 'trial').length}</div>
          <div className="stat-label">Trials</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">₵{tenants.reduce((sum, t) => sum + t.monthlyRevenue, 0).toFixed(2)}</div>
          <div className="stat-label">Monthly Revenue</div>
        </div>
      </div>

      <div className="tenant-table-container">
        <table className="tenant-table">
          <thead>
            <tr>
              <th>Tenant</th>
              <th>Domain</th>
              <th>Plan</th>
              <th>Status</th>
              <th>Usage</th>
              <th>Stores</th>
              <th>Revenue</th>
              <th>Contact</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTenants.map(tenant => {
              const statusBadge = getStatusBadge(tenant.status);
              const planBadge = getPlanBadge(tenant.plan);
              const userUsage = calculateUsagePercentage(tenant.currentUsers, tenant.maxUsers);
              const productUsage = calculateUsagePercentage(tenant.currentProducts, tenant.maxProducts);
              const storageUsage = calculateUsagePercentage(tenant.storageUsed, tenant.storageLimit);
              const storeUsage = calculateUsagePercentage(tenant.currentStores, tenant.maxStores);
              
              return (
                <tr key={tenant.id}>
                  <td>
                    <div className="tenant-info">
                      <div className="tenant-name">
                        <strong>{tenant.name}</strong>
                        <small className="tenant-size">{tenant.size}</small>
                      </div>
                      <div className="tenant-industry">{tenant.industry}</div>
                    </div>
                  </td>
                  <td>
                    <div className="domain-info">
                      <div>{tenant.subdomain}.multipos.com</div>
                      <small>{tenant.domain}</small>
                    </div>
                  </td>
                  <td>
                    <span 
                      className="plan-badge"
                      style={{ 
                        backgroundColor: planBadge.bg, 
                        color: planBadge.color 
                      }}
                    >
                      {planBadge.text}
                    </span>
                  </td>
                  <td>
                    <span 
                      className="status-badge"
                      style={{ 
                        backgroundColor: statusBadge.bg, 
                        color: statusBadge.color 
                      }}
                    >
                      {statusBadge.text}
                    </span>
                  </td>
                  <td>
                    <div className="usage-info">
                      <div className="usage-item">
                        <span>Users:</span>
                        <div className="usage-bar">
                          <div 
                            className="usage-fill" 
                            style={{ 
                              width: `${userUsage}%`,
                              backgroundColor: getUsageColor(userUsage)
                            }}
                          ></div>
                        </div>
                        <small>{tenant.currentUsers}/{tenant.maxUsers}</small>
                      </div>
                      <div className="usage-item">
                        <span>Storage:</span>
                        <div className="usage-bar">
                          <div 
                            className="usage-fill" 
                            style={{ 
                              width: `${storageUsage}%`,
                              backgroundColor: getUsageColor(storageUsage)
                            }}
                          ></div>
                        </div>
                        <small>{tenant.storageUsed}GB/{tenant.storageLimit}GB</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="stores-usage">
                      <div className="usage-bar">
                        <div 
                          className="usage-fill" 
                          style={{ 
                            width: `${storeUsage}%`,
                            backgroundColor: getUsageColor(storeUsage)
                          }}
                        ></div>
                      </div>
                      <small>{tenant.currentStores}/{tenant.maxStores} stores</small>
                    </div>
                  </td>
                  <td>
                    <div className="revenue-info">
                      <div>₵{tenant.monthlyRevenue.toFixed(2)}/mo</div>
                      <small>₵{tenant.totalRevenue.toFixed(2)} total</small>
                    </div>
                  </td>
                  <td>
                    <div className="contact-info">
                      <div>{tenant.contactPerson.name}</div>
                      <small>{tenant.contactPerson.email}</small>
                    </div>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-edit"
                        onClick={() => handleEditTenant(tenant)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => handleDeleteTenant(tenant.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Tenant Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{editingTenant ? 'Edit Tenant' : 'Add New Tenant'}</h2>
              <button className="modal-close" onClick={() => {
                setShowAddModal(false);
                setEditingTenant(null);
                resetForm();
              }}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label>Tenant Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter tenant name"
                  />
                </div>
                <div className="form-group">
                  <label>Domain *</label>
                  <input
                    type="text"
                    value={formData.domain}
                    onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                    placeholder="example.com"
                  />
                </div>
                <div className="form-group">
                  <label>Subdomain *</label>
                  <input
                    type="text"
                    value={formData.subdomain}
                    onChange={(e) => setFormData({ ...formData, subdomain: e.target.value })}
                    placeholder="tenant-name"
                  />
                </div>
                <div className="form-group">
                  <label>Industry</label>
                  <select
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                  >
                    <option value="">Select industry</option>
                    {industries.map(industry => (
                      <option key={industry} value={industry}>{industry}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Size</label>
                  <select
                    value={formData.size}
                    onChange={(e) => setFormData({ ...formData, size: e.target.value as any })}
                  >
                    {sizes.map(size => (
                      <option key={size} value={size}>{size.charAt(0).toUpperCase() + size.slice(1)}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Plan</label>
                  <select
                    value={formData.plan}
                    onChange={(e) => setFormData({ ...formData, plan: e.target.value as any })}
                  >
                    <option value="basic">Basic ($49/mo)</option>
                    <option value="professional">Professional ($299/mo)</option>
                    <option value="enterprise">Enterprise ($999/mo)</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  >
                    <option value="trial">Trial</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Billing Cycle</label>
                  <select
                    value={formData.billingCycle}
                    onChange={(e) => setFormData({ ...formData, billingCycle: e.target.value as any })}
                  >
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Max Users</label>
                  <input
                    type="number"
                    value={formData.maxUsers}
                    onChange={(e) => setFormData({ ...formData, maxUsers: parseInt(e.target.value) })}
                    placeholder="10"
                  />
                </div>
                <div className="form-group">
                  <label>Max Products</label>
                  <input
                    type="number"
                    value={formData.maxProducts}
                    onChange={(e) => setFormData({ ...formData, maxProducts: parseInt(e.target.value) })}
                    placeholder="1000"
                  />
                </div>
                <div className="form-group">
                  <label>Max Stores</label>
                  <input
                    type="number"
                    value={formData.maxStores}
                    onChange={(e) => setFormData({ ...formData, maxStores: parseInt(e.target.value) })}
                    placeholder="1"
                    min="1"
                  />
                </div>
                <div className="form-group">
                  <label>Storage Limit (GB)</label>
                  <input
                    type="number"
                    value={formData.storageLimit}
                    onChange={(e) => setFormData({ ...formData, storageLimit: parseInt(e.target.value) })}
                    placeholder="25"
                  />
                </div>
                <div className="form-group">
                  <label>Contact Name</label>
                  <input
                    type="text"
                    value={formData.contactPerson?.name}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      contactPerson: { 
                        name: e.target.value,
                        email: formData.contactPerson?.email || '',
                        phone: formData.contactPerson?.phone || ''
                      }
                    })}
                    placeholder="Contact person name"
                  />
                </div>
                <div className="form-group">
                  <label>Contact Email</label>
                  <input
                    type="email"
                    value={formData.contactPerson?.email}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      contactPerson: { 
                        name: formData.contactPerson?.name || '',
                        email: e.target.value,
                        phone: formData.contactPerson?.phone || ''
                      }
                    })}
                    placeholder="contact@example.com"
                  />
                </div>
                <div className="form-group">
                  <label>Contact Phone</label>
                  <input
                    type="tel"
                    value={formData.contactPerson?.phone}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      contactPerson: { 
                        name: formData.contactPerson?.name || '',
                        email: formData.contactPerson?.email || '',
                        phone: e.target.value
                      }
                    })}
                    placeholder="+1-555-0123"
                  />
                </div>
                <div className="form-group">
                  <label>Street Address</label>
                  <input
                    type="text"
                    value={formData.address?.street}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      address: { 
                        street: e.target.value,
                        city: formData.address?.city || '',
                        state: formData.address?.state || '',
                        country: formData.address?.country || '',
                        zipCode: formData.address?.zipCode || ''
                      }
                    })}
                    placeholder="123 Business Ave"
                  />
                </div>
                <div className="form-group">
                  <label>City</label>
                  <input
                    type="text"
                    value={formData.address?.city}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      address: { 
                        street: formData.address?.street || '',
                        city: e.target.value,
                        state: formData.address?.state || '',
                        country: formData.address?.country || '',
                        zipCode: formData.address?.zipCode || ''
                      }
                    })}
                    placeholder="Ghana"
                  />
                </div>
                <div className="form-group">
                  <label>State</label>
                  <input
                    type="text"
                    value={formData.address?.state}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      address: { 
                        street: formData.address?.street || '',
                        city: formData.address?.city || '',
                        state: e.target.value,
                        country: formData.address?.country || '',
                        zipCode: formData.address?.zipCode || ''
                      }
                    })}
                    placeholder="Ghana"
                  />
                </div>
                <div className="form-group">
                  <label>ZIP Code</label>
                  <input
                    type="text"
                    value={formData.address?.zipCode}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      address: { 
                        street: formData.address?.street || '',
                        city: formData.address?.city || '',
                        state: formData.address?.state || '',
                        country: formData.address?.country || '',
                        zipCode: e.target.value
                      }
                    })}
                    placeholder="10001"
                  />
                </div>
                <div className="form-group">
                  <label>Country</label>
                  <input
                    type="text"
                    value={formData.address?.country}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      address: { 
                        street: formData.address?.street || '',
                        city: formData.address?.city || '',
                        state: formData.address?.state || '',
                        country: e.target.value,
                        zipCode: formData.address?.zipCode || ''
                      }
                    })}
                    placeholder="Ghana"
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => {
                setShowAddModal(false);
                setEditingTenant(null);
                resetForm();
              }}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={editingTenant ? handleUpdateTenant : handleAddTenant}
              >
                {editingTenant ? 'Update Tenant' : 'Add Tenant'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TenantManagement;
