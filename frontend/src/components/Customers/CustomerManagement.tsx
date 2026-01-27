import React, { useState } from 'react';

interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  dateOfBirth?: string;
  loyaltyPoints: number;
  totalSpent: number;
  orderCount: number;
  lastOrderDate?: string;
  status: 'active' | 'inactive' | 'vip';
  createdAt: string;
  updatedAt: string;
}

interface CustomerManagementProps {
  onBack: () => void;
}

const CustomerManagement: React.FC<CustomerManagementProps> = ({ onBack }) => {
  const [customers, setCustomers] = useState<Customer[]>([
    {
      id: '1',
      firstName: 'John',
      lastName: 'Smith',
      email: 'john.smith@email.com',
      phone: '+1-555-0123',
      address: '123 Main St',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'USA',
      dateOfBirth: '1985-06-15',
      loyaltyPoints: 1250,
      totalSpent: 2456.78,
      orderCount: 23,
      lastOrderDate: '2024-01-20',
      status: 'vip',
      createdAt: '2023-01-15',
      updatedAt: '2024-01-20'
    },
    {
      id: '2',
      firstName: 'Sarah',
      lastName: 'Johnson',
      email: 'sarah.j@email.com',
      phone: '+1-555-0124',
      address: '456 Oak Ave',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90001',
      country: 'USA',
      loyaltyPoints: 450,
      totalSpent: 892.50,
      orderCount: 12,
      lastOrderDate: '2024-01-18',
      status: 'active',
      createdAt: '2023-03-10',
      updatedAt: '2024-01-18'
    },
    {
      id: '3',
      firstName: 'Mike',
      lastName: 'Davis',
      email: 'mike.davis@email.com',
      phone: '+1-555-0125',
      address: '789 Pine Rd',
      city: 'Chicago',
      state: 'IL',
      zipCode: '60007',
      country: 'USA',
      loyaltyPoints: 200,
      totalSpent: 445.25,
      orderCount: 8,
      lastOrderDate: '2024-01-15',
      status: 'active',
      createdAt: '2023-06-20',
      updatedAt: '2024-01-15'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState<Partial<Customer>>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'USA',
    dateOfBirth: '',
    loyaltyPoints: 0,
    status: 'active'
  });

  const statuses = ['all', 'active', 'inactive', 'vip'];

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = 
      customer.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone.includes(searchTerm);
    const matchesStatus = selectedStatus === 'all' || customer.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const handleAddCustomer = () => {
    if (!formData.firstName || !formData.lastName || !formData.email) {
      alert('Please fill in all required fields');
      return;
    }

    const newCustomer: Customer = {
      id: Date.now().toString(),
      firstName: formData.firstName || '',
      lastName: formData.lastName || '',
      email: formData.email || '',
      phone: formData.phone || '',
      address: formData.address || '',
      city: formData.city || '',
      state: formData.state || '',
      zipCode: formData.zipCode || '',
      country: formData.country || 'USA',
      dateOfBirth: formData.dateOfBirth,
      loyaltyPoints: formData.loyaltyPoints || 0,
      totalSpent: 0,
      orderCount: 0,
      status: formData.status as 'active' | 'inactive' | 'vip' || 'active',
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    };

    setCustomers([...customers, newCustomer]);
    setShowAddModal(false);
    resetForm();
    alert('Customer added successfully!');
  };

  const handleEditCustomer = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormData(customer);
    setShowAddModal(true);
  };

  const handleUpdateCustomer = () => {
    if (!editingCustomer || !formData.firstName || !formData.lastName || !formData.email) {
      alert('Please fill in all required fields');
      return;
    }

    const updatedCustomers = customers.map(c =>
      c.id === editingCustomer.id
        ? {
            ...c,
            ...formData,
            updatedAt: new Date().toISOString().split('T')[0]
          }
        : c
    );

    setCustomers(updatedCustomers);
    setShowAddModal(false);
    setEditingCustomer(null);
    resetForm();
    alert('Customer updated successfully!');
  };

  const handleDeleteCustomer = (id: string) => {
    if (confirm('Are you sure you want to delete this customer?')) {
      setCustomers(customers.filter(c => c.id !== id));
      alert('Customer deleted successfully!');
    }
  };

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'USA',
      dateOfBirth: '',
      loyaltyPoints: 0,
      status: 'active'
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { color: '#27ae60', bg: '#d4edda' },
      inactive: { color: '#6c757d', bg: '#e9ecef' },
      vip: { color: '#ffc107', bg: '#fff3cd' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.active;
    
    return {
      color: config.color,
      bg: config.bg,
      text: status.toUpperCase()
    };
  };

  return (
    <div className="customer-management">
      <div className="customer-filters">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search customers..."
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
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            + Add Customer
          </button>
        </div>
      </div>

      <div className="customer-stats">
        <div className="stat-card">
          <div className="stat-value">{customers.length}</div>
          <div className="stat-label">Total Customers</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{customers.filter(c => c.status === 'active').length}</div>
          <div className="stat-label">Active</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{customers.filter(c => c.status === 'vip').length}</div>
          <div className="stat-label">VIP Customers</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">₵{customers.reduce((sum, c) => sum + c.totalSpent, 0).toFixed(2)}</div>
          <div className="stat-label">Total Revenue</div>
        </div>
      </div>

      <div className="customer-table-container">
        <table className="customer-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Location</th>
              <th>Loyalty Points</th>
              <th>Total Spent</th>
              <th>Orders</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.map(customer => {
              const statusBadge = getStatusBadge(customer.status);
              return (
                <tr key={customer.id}>
                  <td>
                    <div className="customer-name-cell">
                      <strong>{customer.firstName} {customer.lastName}</strong>
                      {customer.lastOrderDate && (
                        <small className="last-order">Last: {customer.lastOrderDate}</small>
                      )}
                    </div>
                  </td>
                  <td>{customer.email}</td>
                  <td>{customer.phone}</td>
                  <td>
                    <div className="location-cell">
                      <div>{customer.city}, {customer.state}</div>
                      <small>{customer.country}</small>
                    </div>
                  </td>
                  <td>
                    <span className="loyalty-points">{customer.loyaltyPoints.toLocaleString()}</span>
                  </td>
                  <td>₵{customer.totalSpent.toFixed(2)}</td>
                  <td>{customer.orderCount}</td>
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
                    <div className="action-buttons">
                      <button
                        className="btn-edit"
                        onClick={() => handleEditCustomer(customer)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => handleDeleteCustomer(customer.id)}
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

      {/* Add/Edit Customer Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{editingCustomer ? 'Edit Customer' : 'Add New Customer'}</h2>
              <button className="modal-close" onClick={() => {
                setShowAddModal(false);
                setEditingCustomer(null);
                resetForm();
              }}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label>First Name *</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    placeholder="Enter first name"
                  />
                </div>
                <div className="form-group">
                  <label>Last Name *</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    placeholder="Enter last name"
                  />
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="Enter email"
                  />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="Enter phone number"
                  />
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Enter address"
                  />
                </div>
                <div className="form-group">
                  <label>City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="Enter city"
                  />
                </div>
                <div className="form-group">
                  <label>State</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    placeholder="Enter state"
                  />
                </div>
                <div className="form-group">
                  <label>ZIP Code</label>
                  <input
                    type="text"
                    value={formData.zipCode}
                    onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                    placeholder="Enter ZIP code"
                  />
                </div>
                <div className="form-group">
                  <label>Country</label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    placeholder="Enter country"
                  />
                </div>
                <div className="form-group">
                  <label>Date of Birth</label>
                  <input
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Loyalty Points</label>
                  <input
                    type="number"
                    value={formData.loyaltyPoints}
                    onChange={(e) => setFormData({ ...formData, loyaltyPoints: parseInt(e.target.value) })}
                    placeholder="0"
                  />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="vip">VIP</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => {
                setShowAddModal(false);
                setEditingCustomer(null);
                resetForm();
              }}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={editingCustomer ? handleUpdateCustomer : handleAddCustomer}
              >
                {editingCustomer ? 'Update Customer' : 'Add Customer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerManagement;
