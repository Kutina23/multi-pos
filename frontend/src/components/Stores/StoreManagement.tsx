import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Store, Address, Contact, StoreSettings } from '../../contexts/TenantContext';

interface StoreFormData {
  name: string;
  type: 'physical' | 'online' | 'hybrid';
  address: Address;
  contact: Contact;
  status: 'active' | 'inactive' | 'maintenance';
  currency: string;
  timezone: string;
  manager: string;
  settings: StoreSettings;
}

interface StoreManagementProps {
  onBack: () => void;
}

const StoreManagement: React.FC<StoreManagementProps> = ({ onBack }) => {
  const { user, hasPermission } = useAuth();
  const [stores, setStores] = useState<Store[]>([
    {
      id: '1',
      name: 'Main Store - Downtown',
      type: 'physical',
      tenantId: 'tenant-1',
      address: {
        street: '123 Main Street',
        city: 'New York',
        state: 'NY',
        country: 'USA',
        zipCode: '10001'
      },
      contact: {
        phone: '+1-555-0123',
        email: 'downtown@company.com',
        website: 'https://downtown.company.com'
      },
      status: 'active',
      currency: 'USD',
      timezone: 'America/New_York',
      manager: 'John Smith',
      staff: 12,
      openHours: {
        monday: '9:00 AM - 8:00 PM',
        tuesday: '9:00 AM - 8:00 PM',
        wednesday: '9:00 AM - 8:00 PM',
        thursday: '9:00 AM - 8:00 PM',
        friday: '9:00 AM - 9:00 PM',
        saturday: '10:00 AM - 9:00 PM',
        sunday: '11:00 AM - 6:00 PM'
      },
      settings: {
        enableOnlineOrders: true,
        enableDelivery: true,
        enablePickup: true,
        taxRate: 8.5,
        deliveryFee: 5.99
      },
      createdAt: '2024-01-15',
      updatedAt: '2024-01-15'
    },
    {
      id: '2',
      name: 'Online Store',
      type: 'online',
      tenantId: 'tenant-1',
      address: {
        street: '',
        city: '',
        state: '',
        country: 'USA',
        zipCode: ''
      },
      contact: {
        phone: '+1-555-0456',
        email: 'online@company.com',
        website: 'https://shop.company.com'
      },
      status: 'active',
      currency: 'USD',
      timezone: 'America/New_York',
      manager: 'Sarah Johnson',
      staff: 5,
      openHours: {
        monday: '24/7',
        tuesday: '24/7',
        wednesday: '24/7',
        thursday: '24/7',
        friday: '24/7',
        saturday: '24/7',
        sunday: '24/7'
      },
      settings: {
        enableOnlineOrders: true,
        enableDelivery: true,
        enablePickup: false,
        taxRate: 8.5,
        deliveryFee: 0
      },
      createdAt: '2024-01-10',
      updatedAt: '2024-01-10'
    },
    {
      id: '3',
      name: 'Branch - West Side',
      type: 'hybrid',
      tenantId: 'tenant-2',
      address: {
        street: '456 West Avenue',
        city: 'Los Angeles',
        state: 'CA',
        country: 'USA',
        zipCode: '90001'
      },
      contact: {
        phone: '+1-555-0789',
        email: 'westside@company.com',
        website: 'https://westside.company.com'
      },
      status: 'active',
      currency: 'USD',
      timezone: 'America/Los_Angeles',
      manager: 'Mike Wilson',
      staff: 8,
      openHours: {
        monday: '10:00 AM - 7:00 PM',
        tuesday: '10:00 AM - 7:00 PM',
        wednesday: '10:00 AM - 7:00 PM',
        thursday: '10:00 AM - 7:00 PM',
        friday: '10:00 AM - 8:00 PM',
        saturday: '10:00 AM - 8:00 PM',
        sunday: '12:00 PM - 5:00 PM'
      },
      settings: {
        enableOnlineOrders: true,
        enableDelivery: false,
        enablePickup: true,
        taxRate: 9.5,
        deliveryFee: 0
      },
      createdAt: '2024-01-05',
      updatedAt: '2024-01-05'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStore, setEditingStore] = useState<Store | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | 'physical' | 'online' | 'hybrid'>('all');

  const [formData, setFormData] = useState<StoreFormData>({
    name: '',
    type: 'physical' as 'physical' | 'online' | 'hybrid',
    address: {
      street: '',
      city: '',
      state: '',
      country: '',
      zipCode: ''
    },
    contact: {
      phone: '',
      email: '',
      website: ''
    },
    status: 'active' as 'active' | 'inactive' | 'maintenance',
    currency: 'USD',
    timezone: 'America/New_York',
    manager: '',
    settings: {
      enableOnlineOrders: false,
      enableDelivery: false,
      enablePickup: false,
      taxRate: 0,
      deliveryFee: 0
    }
  });

  const filteredStores = stores.filter(store => {
    const matchesSearch = store.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         store.manager.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         store.contact.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || store.type === selectedType;
    
    // Tenant-based access control
    const matchesTenant = user?.role === 'super_admin' || 
                         (user?.role === 'tenant_admin' && store.tenantId === user.tenantId) ||
                         (user?.role === 'staff' && store.tenantId === user.tenantId);
    
    return matchesSearch && matchesType && matchesTenant;
  });

  const handleAddStore = () => {
    if (!hasPermission('manage_stores')) {
      alert('You do not have permission to manage stores');
      return;
    }

    // Check store limit for tenant admins
    if (user?.role === 'tenant_admin') {
      const currentTenantStores = stores.filter(s => s.tenantId === user.tenantId).length;
      // For demo, we'll assume a limit of 5 stores per tenant
      // In real app, this would come from tenant data
      const maxStoresPerTenant = 5;
      
      if (currentTenantStores >= maxStoresPerTenant) {
        alert(`You have reached your store limit (${maxStoresPerTenant} stores). Please contact your administrator to increase your limit.`);
        return;
      }
    }

    const newStore: Store = {
      id: Date.now().toString(),
      ...formData,
      tenantId: user?.tenantId || 'unknown',
      staff: 0,
      openHours: {
        monday: '9:00 AM - 5:00 PM',
        tuesday: '9:00 AM - 5:00 PM',
        wednesday: '9:00 AM - 5:00 PM',
        thursday: '9:00 AM - 5:00 PM',
        friday: '9:00 AM - 5:00 PM',
        saturday: 'Closed',
        sunday: 'Closed'
      },
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    };

    setStores([...stores, newStore]);
    resetForm();
    setShowAddModal(false);
  };

  const handleUpdateStore = () => {
    if (!hasPermission('manage_stores')) {
      alert('You do not have permission to manage stores');
      return;
    }

    setStores(stores.map(store => 
      store.id === editingStore?.id ? { ...store, ...formData, updatedAt: new Date().toISOString().split('T')[0] } : store
    ));
    resetForm();
    setEditingStore(null);
    setShowAddModal(false);
  };

  const handleDeleteStore = (storeId: string) => {
    if (!hasPermission('manage_stores')) {
      alert('You do not have permission to manage stores');
      return;
    }

    const storeToDelete = stores.find(s => s.id === storeId);
    if (!storeToDelete) return;

    // Tenant-based access control for deletion
    if (user?.role !== 'super_admin' && storeToDelete.tenantId !== user?.tenantId) {
      alert('You can only delete stores belonging to your tenant');
      return;
    }

    if (confirm('Are you sure you want to delete this store?')) {
      setStores(stores.filter(store => store.id !== storeId));
    }
  };

  const handleEditStore = (store: Store) => {
    // Tenant-based access control for editing
    if (user?.role !== 'super_admin' && store.tenantId !== user?.tenantId) {
      alert('You can only edit stores belonging to your tenant');
      return;
    }

    setEditingStore(store);
    setFormData({
      name: store.name,
      type: store.type,
      address: store.address,
      contact: store.contact,
      status: store.status,
      currency: store.currency,
      timezone: store.timezone,
      manager: store.manager,
      settings: store.settings
    });
    setShowAddModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'physical',
      address: {
        street: '',
        city: '',
        state: '',
        country: '',
        zipCode: ''
      },
      contact: {
        phone: '',
        email: '',
        website: ''
      },
      status: 'active',
      currency: 'USD',
      timezone: 'America/New_York',
      manager: '',
      settings: {
        enableOnlineOrders: false,
        enableDelivery: false,
        enablePickup: false,
        taxRate: 0,
        deliveryFee: 0
      }
    });
  };

  return (
    <div className="store-management">
      <div className="store-filters">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search stores..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-controls">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as any)}
            className="filter-select"
          >
            <option value="all">All Types</option>
            <option value="physical">Physical</option>
            <option value="online">Online</option>
            <option value="hybrid">Hybrid</option>
          </select>
          {hasPermission('manage_stores') && (
            <button 
              className="btn btn-primary" 
              onClick={() => {
                resetForm();
                setEditingStore(null);
                setShowAddModal(true);
              }}
            >
              Add Store
            </button>
          )}
        </div>
      </div>

      {/* User Access Info */}
      <div className="user-access-info" style={{ 
        background: '#f8f9fa', 
        padding: '15px', 
        borderRadius: '8px', 
        marginBottom: '20px',
        border: '1px solid #e1e5e9'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <strong>Current Role:</strong> {user?.role?.replace('_', ' ').toUpperCase()}
            {user?.tenantId && <span style={{ marginLeft: '15px' }}><strong>Tenant:</strong> {user.tenantId}</span>}
          </div>
          <div style={{ fontSize: '14px', color: '#666' }}>
            {user?.role === 'super_admin' ? 'Can manage all stores' : (
              <span>
                Stores: {stores.filter(s => s.tenantId === user?.tenantId).length}/5 stores used
                {stores.filter(s => s.tenantId === user?.tenantId).length >= 5 && 
                  <span style={{ color: '#e74c3c', marginLeft: '10px' }}>⚠️ Limit reached</span>
                }
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="store-grid">
        {filteredStores.map(store => (
          <div key={store.id} className="store-card">
            <div className="store-header-info">
              <div className="store-type-badge">
                {store.type === 'physical' && '🏪'}
                {store.type === 'online' && '🌐'}
                {store.type === 'hybrid' && '🏪+🌐'}
                {store.type}
              </div>
              <span className={`status-badge ${store.status}`}>
                {store.status}
              </span>
            </div>
            <h3 className="store-name">{store.name}</h3>
            <div className="store-details">
              <p><strong>Manager:</strong> {store.manager}</p>
              <p><strong>Staff:</strong> {store.staff} employees</p>
              <p><strong>Store ID:</strong> {store.id}</p>
              <p><strong>Tenant:</strong> {store.tenantId}</p>
              <p><strong>Contact:</strong> {store.contact.phone}</p>
              <p><strong>Email:</strong> {store.contact.email}</p>
              {store.address.street && (
                <p><strong>Address:</strong> {store.address.street}, {store.address.city}, {store.address.state}</p>
              )}
              {store.contact.website && (
                <p><strong>Website:</strong> <a href={store.contact.website} target="_blank" rel="noopener noreferrer">{store.contact.website}</a></p>
              )}
            </div>
            <div className="store-settings">
              <div className="setting-item">
                <span className="setting-label">Online Orders:</span>
                <span className={`setting-value ${store.settings.enableOnlineOrders ? 'enabled' : 'disabled'}`}>
                  {store.settings.enableOnlineOrders ? '✓' : '✗'}
                </span>
              </div>
              <div className="setting-item">
                <span className="setting-label">Delivery:</span>
                <span className={`setting-value ${store.settings.enableDelivery ? 'enabled' : 'disabled'}`}>
                  {store.settings.enableDelivery ? '✓' : '✗'}
                </span>
              </div>
              <div className="setting-item">
                <span className="setting-label">Pickup:</span>
                <span className={`setting-value ${store.settings.enablePickup ? 'enabled' : 'disabled'}`}>
                  {store.settings.enablePickup ? '✓' : '✗'}
                </span>
              </div>
            </div>
            <div className="store-actions">
              {hasPermission('manage_stores') && (
                <>
                  {/* Only allow editing if user owns the store or is super admin */}
                  {(user?.role === 'super_admin' || store.tenantId === user?.tenantId) && (
                    <>
                      <button 
                        className="btn-edit"
                        onClick={() => handleEditStore(store)}
                      >
                        Edit
                      </button>
                      <button 
                        className="btn-delete"
                        onClick={() => handleDeleteStore(store.id)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                  {user?.role === 'tenant_admin' && store.tenantId !== user?.tenantId && (
                    <span style={{ color: '#666', fontSize: '12px' }}>No access</span>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Store Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal large-modal">
            <div className="modal-header">
              <h2>{editingStore ? 'Edit Store' : 'Add New Store'}</h2>
              <button 
                className="modal-close"
                onClick={() => {
                  setShowAddModal(false);
                  setEditingStore(null);
                }}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label>Store Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Store Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value as any})}
                    className="form-select"
                  >
                    <option value="physical">Physical Store</option>
                    <option value="online">Online Store</option>
                    <option value="hybrid">Hybrid Store</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Manager</label>
                <input
                  type="text"
                  value={formData.manager}
                  onChange={(e) => setFormData({...formData, manager: e.target.value})}
                  className="form-input"
                />
              </div>
              {formData.type !== 'online' && (
                <div className="address-fields">
                  <h4>Address</h4>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Street</label>
                      <input
                        type="text"
                        value={formData.address.street}
                        onChange={(e) => setFormData({
                          ...formData, 
                          address: {...formData.address, street: e.target.value}
                        })}
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label>City</label>
                      <input
                        type="text"
                        value={formData.address.city}
                        onChange={(e) => setFormData({
                          ...formData, 
                          address: {...formData.address, city: e.target.value}
                        })}
                        className="form-input"
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>State</label>
                      <input
                        type="text"
                        value={formData.address.state}
                        onChange={(e) => setFormData({
                          ...formData, 
                          address: {...formData.address, state: e.target.value}
                        })}
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label>ZIP Code</label>
                      <input
                        type="text"
                        value={formData.address.zipCode}
                        onChange={(e) => setFormData({
                          ...formData, 
                          address: {...formData.address, zipCode: e.target.value}
                        })}
                        className="form-input"
                      />
                    </div>
                  </div>
                </div>
              )}
              <div className="form-row">
                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    value={formData.contact.phone}
                    onChange={(e) => setFormData({
                      ...formData, 
                      contact: {...formData.contact, phone: e.target.value}
                    })}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={formData.contact.email}
                    onChange={(e) => setFormData({
                      ...formData, 
                      contact: {...formData.contact, email: e.target.value}
                    })}
                    className="form-input"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Website</label>
                <input
                  type="url"
                  value={formData.contact.website}
                  onChange={(e) => setFormData({
                    ...formData, 
                    contact: {...formData.contact, website: e.target.value}
                  })}
                  className="form-input"
                  placeholder="https://example.com"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value as any})}
                    className="form-select"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Currency</label>
                  <select
                    value={formData.currency}
                    onChange={(e) => setFormData({...formData, currency: e.target.value})}
                    className="form-select"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="CAD">CAD</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <h4>Store Settings</h4>
                <div className="checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.settings.enableOnlineOrders}
                      onChange={(e) => setFormData({
                        ...formData, 
                        settings: {...formData.settings, enableOnlineOrders: e.target.checked}
                      })}
                    />
                    Enable Online Orders
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.settings.enableDelivery}
                      onChange={(e) => setFormData({
                        ...formData, 
                        settings: {...formData.settings, enableDelivery: e.target.checked}
                      })}
                    />
                    Enable Delivery
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.settings.enablePickup}
                      onChange={(e) => setFormData({
                        ...formData, 
                        settings: {...formData.settings, enablePickup: e.target.checked}
                      })}
                    />
                    Enable Pickup
                  </label>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Tax Rate (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={formData.settings.taxRate}
                    onChange={(e) => setFormData({
                      ...formData, 
                      settings: {...formData.settings, taxRate: parseFloat(e.target.value) || 0}
                    })}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Delivery Fee</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.settings.deliveryFee}
                    onChange={(e) => setFormData({
                      ...formData, 
                      settings: {...formData.settings, deliveryFee: parseFloat(e.target.value) || 0}
                    })}
                    className="form-input"
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setShowAddModal(false);
                  setEditingStore(null);
                }}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={editingStore ? handleUpdateStore : handleAddStore}
              >
                {editingStore ? 'Update Store' : 'Add Store'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoreManagement;
