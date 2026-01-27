import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTenant } from '../../contexts/TenantContext';

export type SalesChannel = 'in_store' | 'online' | 'mobile' | 'phone_social' | 'wholesale';

interface Channel {
  id: string;
  tenantId: string;
  storeId: string;
  type: SalesChannel;
  name: string;
  description: string;
  isActive: boolean;
  settings: {
    enableOrders: boolean;
    enablePayments: boolean;
    enableInventorySync: boolean;
    pricingStrategy: 'standard' | 'premium' | 'discount';
    taxOverride?: number;
    customFields: Record<string, any>;
  };
  staff: Array<{
    userId: string;
    name: string;
    role: string;
    permissions: string[];
  }>;
  metrics: {
    totalOrders: number;
    totalRevenue: number;
    averageOrderValue: number;
    conversionRate: number;
  };
  createdAt: string;
  updatedAt: string;
}

interface ChannelManagementProps {
  onBack: () => void;
}

const ChannelManagement: React.FC<ChannelManagementProps> = ({ onBack }) => {
  const { user, hasPermission } = useAuth();
  const { currentTenant, stores, currentStore } = useTenant();
  
  const [channels, setChannels] = useState<Channel[]>([
    {
      id: 'ch-1',
      tenantId: currentTenant?.id || 'tenant-1',
      storeId: currentStore?.id || 'store-1',
      type: 'in_store',
      name: 'In-Store POS',
      description: 'Physical point of sales at the main store',
      isActive: true,
      settings: {
        enableOrders: true,
        enablePayments: true,
        enableInventorySync: true,
        pricingStrategy: 'standard',
        customFields: {
          receiptPrinter: 'thermal',
          barcodeScanner: true,
          cashDrawer: true
        }
      },
      staff: [
        { userId: 'user-1', name: 'John Smith', role: 'Manager', permissions: ['full_access'] },
        { userId: 'user-2', name: 'Sarah Johnson', role: 'Cashier', permissions: ['sales', 'refunds'] }
      ],
      metrics: {
        totalOrders: 1247,
        totalRevenue: 45678.90,
        averageOrderValue: 36.62,
        conversionRate: 89.5
      },
      createdAt: '2024-01-01',
      updatedAt: '2024-01-15'
    },
    {
      id: 'ch-2',
      tenantId: currentTenant?.id || 'tenant-1',
      storeId: currentStore?.id || 'store-1',
      type: 'online',
      name: 'Online Store',
      description: 'E-commerce website sales channel',
      isActive: true,
      settings: {
        enableOrders: true,
        enablePayments: true,
        enableInventorySync: true,
        pricingStrategy: 'standard',
        taxOverride: 8.5,
        customFields: {
          websiteUrl: 'https://shop.demobusiness.com',
          enableGuestCheckout: true,
          enableWishlist: true
        }
      },
      staff: [
        { userId: 'user-3', name: 'Mike Wilson', role: 'Online Manager', permissions: ['order_management', 'customer_service'] }
      ],
      metrics: {
        totalOrders: 892,
        totalRevenue: 32456.78,
        averageOrderValue: 36.38,
        conversionRate: 3.2
      },
      createdAt: '2024-01-01',
      updatedAt: '2024-01-15'
    },
    {
      id: 'ch-3',
      tenantId: currentTenant?.id || 'tenant-1',
      storeId: currentStore?.id || 'store-1',
      type: 'mobile',
      name: 'Mobile Sales',
      description: 'Mobile app and tablet-based sales',
      isActive: false,
      settings: {
        enableOrders: true,
        enablePayments: true,
        enableInventorySync: true,
        pricingStrategy: 'premium',
        customFields: {
          offlineMode: true,
          gpsTracking: true,
          customerSignature: true
        }
      },
      staff: [],
      metrics: {
        totalOrders: 0,
        totalRevenue: 0,
        averageOrderValue: 0,
        conversionRate: 0
      },
      createdAt: '2024-01-10',
      updatedAt: '2024-01-10'
    }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingChannel, setEditingChannel] = useState<Channel | null>(null);
  const [selectedStore, setSelectedStore] = useState(currentStore?.id || '');

  const [formData, setFormData] = useState<{
    name: string;
    type: SalesChannel;
    description: string;
    storeId: string;
    settings: {
      enableOrders: boolean;
      enablePayments: boolean;
      enableInventorySync: boolean;
      pricingStrategy: 'standard' | 'premium' | 'discount';
      taxOverride?: number;
      customFields: Record<string, any>;
    };
  }>({
    name: '',
    type: 'in_store' as SalesChannel,
    description: '',
    storeId: currentStore?.id || '',
    settings: {
      enableOrders: true,
      enablePayments: true,
      enableInventorySync: true,
      pricingStrategy: 'standard' as 'standard' | 'premium' | 'discount',
      taxOverride: 0,
      customFields: {}
    }
  });

  const channelTypes = [
    { value: 'in_store', label: 'In-Store POS', icon: '🏪', description: 'Physical store checkout' },
    { value: 'online', label: 'Online Store', icon: '🌐', description: 'E-commerce website' },
    { value: 'mobile', label: 'Mobile Sales', icon: '📱', description: 'Mobile app & tablets' },
    { value: 'phone_social', label: 'Phone/Social', icon: '📞', description: 'Phone and social media orders' },
    { value: 'wholesale', label: 'Wholesale/B2B', icon: '🏭', description: 'Business to business sales' }
  ];

  const pricingStrategies = [
    { value: 'standard', label: 'Standard Pricing', description: 'Regular retail prices' },
    { value: 'premium', label: 'Premium Pricing', description: 'Higher prices for premium service' },
    { value: 'discount', label: 'Discount Pricing', description: 'Lower prices for volume sales' }
  ];

  const filteredChannels = channels.filter(channel => {
    const matchesStore = selectedStore === '' || channel.storeId === selectedStore;
    const matchesTenant = channel.tenantId === currentTenant?.id;
    return matchesStore && matchesTenant;
  });

  const handleAddChannel = () => {
    if (!hasPermission('manage_stores')) {
      alert('You do not have permission to manage channels');
      return;
    }

    const newChannel: Channel = {
      id: `ch-${Date.now()}`,
      tenantId: currentTenant?.id || 'unknown',
      storeId: formData.storeId,
      type: formData.type,
      name: formData.name,
      description: formData.description,
      isActive: true,
      settings: formData.settings,
      staff: [],
      metrics: {
        totalOrders: 0,
        totalRevenue: 0,
        averageOrderValue: 0,
        conversionRate: 0
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setChannels([...channels, newChannel]);
    resetForm();
    setShowAddModal(false);
  };

  const handleUpdateChannel = () => {
    if (!hasPermission('manage_stores')) {
      alert('You do not have permission to manage channels');
      return;
    }

    setChannels(channels.map(channel => 
      channel.id === editingChannel?.id 
        ? { ...channel, ...formData, updatedAt: new Date().toISOString() }
        : channel
    ));
    resetForm();
    setEditingChannel(null);
    setShowAddModal(false);
  };

  const handleToggleChannel = (channelId: string) => {
    if (!hasPermission('manage_stores')) {
      alert('You do not have permission to manage channels');
      return;
    }

    setChannels(channels.map(channel => 
      channel.id === channelId 
        ? { ...channel, isActive: !channel.isActive, updatedAt: new Date().toISOString() }
        : channel
    ));
  };

  const handleDeleteChannel = (channelId: string) => {
    if (!hasPermission('manage_stores')) {
      alert('You do not have permission to manage channels');
      return;
    }

    if (confirm('Are you sure you want to delete this channel? This action cannot be undone.')) {
      setChannels(channels.filter(channel => channel.id !== channelId));
    }
  };

  const handleEditChannel = (channel: Channel) => {
    setEditingChannel(channel);
    setFormData({
      name: channel.name,
      type: channel.type,
      description: channel.description,
      storeId: channel.storeId,
      settings: {
        ...channel.settings,
        taxOverride: channel.settings.taxOverride ?? 0
      }
    });
    setShowAddModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'in_store',
      description: '',
      storeId: currentStore?.id || '',
      settings: {
        enableOrders: true,
        enablePayments: true,
        enableInventorySync: true,
        pricingStrategy: 'standard',
        taxOverride: 0,
        customFields: {}
      }
    });
  };

  const getChannelIcon = (type: SalesChannel) => {
    const channelType = channelTypes.find(ct => ct.value === type);
    return channelType?.icon || '📊';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className="channel-management">
      <div className="channel-header">
        <div className="channel-filters">
          <div className="filter-group">
            <label>Filter by Store:</label>
            <select
              value={selectedStore}
              onChange={(e) => setSelectedStore(e.target.value)}
              className="filter-select"
            >
              <option value="">All Stores</option>
              {stores.map(store => (
                <option key={store.id} value={store.id}>
                  {store.name}
                </option>
              ))}
            </select>
          </div>
          
          {hasPermission('manage_stores') && (
            <button 
              className="btn btn-primary"
              onClick={() => {
                resetForm();
                setEditingChannel(null);
                setShowAddModal(true);
              }}
            >
              Add Channel
            </button>
          )}
        </div>
      </div>

      <div className="channel-grid">
        {filteredChannels.map(channel => {
          const channelType = channelTypes.find(ct => ct.value === channel.type);
          return (
            <div key={channel.id} className={`channel-card ${!channel.isActive ? 'inactive' : ''}`}>
              <div className="channel-header-info">
                <div className="channel-type-icon">
                  {getChannelIcon(channel.type)}
                </div>
                <div className="channel-title">
                  <h3>{channel.name}</h3>
                  <p className="channel-type">{channelType?.label}</p>
                </div>
                <div className="channel-status">
                  <span className={`status-badge ${channel.isActive ? 'active' : 'inactive'}`}>
                    {channel.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              <div className="channel-description">
                <p>{channel.description}</p>
              </div>

              <div className="channel-metrics">
                <div className="metric-item">
                  <span className="metric-label">Orders</span>
                  <span className="metric-value">{channel.metrics.totalOrders.toLocaleString()}</span>
                </div>
                <div className="metric-item">
                  <span className="metric-label">Revenue</span>
                  <span className="metric-value">{formatCurrency(channel.metrics.totalRevenue)}</span>
                </div>
                <div className="metric-item">
                  <span className="metric-label">Avg Order</span>
                  <span className="metric-value">{formatCurrency(channel.metrics.averageOrderValue)}</span>
                </div>
                <div className="metric-item">
                  <span className="metric-label">Conversion</span>
                  <span className="metric-value">{channel.metrics.conversionRate}%</span>
                </div>
              </div>

              <div className="channel-settings">
                <div className="setting-item">
                  <span>Orders</span>
                  <span className={`setting-value ${channel.settings.enableOrders ? 'enabled' : 'disabled'}`}>
                    {channel.settings.enableOrders ? '✓' : '✗'}
                  </span>
                </div>
                <div className="setting-item">
                  <span>Payments</span>
                  <span className={`setting-value ${channel.settings.enablePayments ? 'enabled' : 'disabled'}`}>
                    {channel.settings.enablePayments ? '✓' : '✗'}
                  </span>
                </div>
                <div className="setting-item">
                  <span>Inventory Sync</span>
                  <span className={`setting-value ${channel.settings.enableInventorySync ? 'enabled' : 'disabled'}`}>
                    {channel.settings.enableInventorySync ? '✓' : '✗'}
                  </span>
                </div>
                <div className="setting-item">
                  <span>Pricing</span>
                  <span className="setting-value">
                    {pricingStrategies.find(ps => ps.value === channel.settings.pricingStrategy)?.label}
                  </span>
                </div>
              </div>

              <div className="channel-staff">
                <strong>Staff ({channel.staff.length}):</strong>
                <div className="staff-list">
                  {channel.staff.slice(0, 3).map(staff => (
                    <span key={staff.userId} className="staff-badge">
                      {staff.name}
                    </span>
                  ))}
                  {channel.staff.length > 3 && (
                    <span className="staff-more">+{channel.staff.length - 3} more</span>
                  )}
                </div>
              </div>

              <div className="channel-actions">
                {hasPermission('manage_stores') && (
                  <>
                    <button 
                      className="btn-toggle"
                      onClick={() => handleToggleChannel(channel.id)}
                    >
                      {channel.isActive ? 'Disable' : 'Enable'}
                    </button>
                    <button 
                      className="btn-edit"
                      onClick={() => handleEditChannel(channel)}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn-delete"
                      onClick={() => handleDeleteChannel(channel.id)}
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Channel Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal large-modal">
            <div className="modal-header">
              <h2>{editingChannel ? 'Edit Channel' : 'Add New Channel'}</h2>
              <button 
                className="modal-close"
                onClick={() => {
                  setShowAddModal(false);
                  setEditingChannel(null);
                }}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label>Channel Type</label>
                <div className="channel-type-selector">
                  {channelTypes.map(type => (
                    <div 
                      key={type.value}
                      className={`channel-type-option ${formData.type === type.value ? 'selected' : ''}`}
                      onClick={() => setFormData({...formData, type: type.value as SalesChannel})}
                    >
                      <div className="channel-type-icon-large">{type.icon}</div>
                      <div className="channel-type-info">
                        <strong>{type.label}</strong>
                        <p>{type.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Channel Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="form-input"
                    placeholder="e.g., Main Store POS"
                  />
                </div>
                <div className="form-group">
                  <label>Store</label>
                  <select
                    value={formData.storeId}
                    onChange={(e) => setFormData({...formData, storeId: e.target.value})}
                    className="form-select"
                  >
                    {stores.map(store => (
                      <option key={store.id} value={store.id}>
                        {store.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="form-textarea"
                  rows={3}
                  placeholder="Describe this sales channel..."
                />
              </div>

              <div className="form-group">
                <h4>Channel Settings</h4>
                <div className="checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.settings.enableOrders}
                      onChange={(e) => setFormData({
                        ...formData, 
                        settings: {...formData.settings, enableOrders: e.target.checked}
                      })}
                    />
                    Enable Order Processing
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.settings.enablePayments}
                      onChange={(e) => setFormData({
                        ...formData, 
                        settings: {...formData.settings, enablePayments: e.target.checked}
                      })}
                    />
                    Enable Payment Processing
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.settings.enableInventorySync}
                      onChange={(e) => setFormData({
                        ...formData, 
                        settings: {...formData.settings, enableInventorySync: e.target.checked}
                      })}
                    />
                    Enable Inventory Synchronization
                  </label>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Pricing Strategy</label>
                  <select
                    value={formData.settings.pricingStrategy}
                    onChange={(e) => setFormData({
                      ...formData, 
                      settings: {...formData.settings, pricingStrategy: e.target.value as any}
                    })}
                    className="form-select"
                  >
                    {pricingStrategies.map(strategy => (
                      <option key={strategy.value} value={strategy.value}>
                        {strategy.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Tax Override (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={formData.settings.taxOverride}
                    onChange={(e) => setFormData({
                      ...formData, 
                      settings: {...formData.settings, taxOverride: parseFloat(e.target.value) || 0}
                    })}
                    className="form-input"
                    placeholder="Leave empty to use default"
                  />
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setShowAddModal(false);
                  setEditingChannel(null);
                }}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={editingChannel ? handleUpdateChannel : handleAddChannel}
              >
                {editingChannel ? 'Update Channel' : 'Add Channel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChannelManagement;
