import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';

interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  category: string;
  paymentTerms: string;
  rating: number;
  status: 'active' | 'inactive' | 'pending';
  products: string[];
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string;
  createdAt: string;
}

interface SupplierProduct {
  id: string;
  name: string;
  sku: string;
  unitPrice: number;
  minOrderQuantity: number;
  leadTime: number;
  supplierId: string;
}

const SupplierManagement: React.FC = () => {
  const { user } = useAuth();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<SupplierProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [activeTab, setActiveTab] = useState<'suppliers' | 'products'>('suppliers');

  const [formData, setFormData] = useState({
    name: '',
    contactPerson: '',
    email: '',
    phone: '',
    address: '',
    category: 'general',
    paymentTerms: 'NET 30',
    rating: 5
  });

  useEffect(() => {
    // Mock data - replace with API call
    const mockSuppliers: Supplier[] = [
      {
        id: 'SUP-001',
        name: 'Tech Supplies Ltd',
        contactPerson: 'John Smith',
        email: 'john@techsupplies.com',
        phone: '+1-555-0101',
        address: '123 Tech Street, Silicon Valley, CA 94000',
        category: 'Electronics',
        paymentTerms: 'NET 30',
        rating: 4.5,
        status: 'active',
        products: ['Laptops', 'Monitors', 'Keyboards'],
        totalOrders: 45,
        totalSpent: 125000,
        lastOrderDate: '2024-01-10',
        createdAt: '2023-06-15'
      },
      {
        id: 'SUP-002',
        name: 'Office Furniture Co',
        contactPerson: 'Sarah Johnson',
        email: 'sarah@officefurniture.com',
        phone: '+1-555-0102',
        address: '456 Furniture Ave, Industrial Park, TX 75000',
        category: 'Furniture',
        paymentTerms: 'NET 15',
        rating: 4.8,
        status: 'active',
        products: ['Desks', 'Chairs', 'Storage'],
        totalOrders: 28,
        totalSpent: 87500,
        lastOrderDate: '2024-01-08',
        createdAt: '2023-08-20'
      },
      {
        id: 'SUP-003',
        name: 'Global Food Imports',
        contactPerson: 'Michael Chen',
        email: 'michael@globalfood.com',
        phone: '+1-555-0103',
        address: '789 Food Blvd, Import District, NY 10000',
        category: 'Food & Beverage',
        paymentTerms: 'COD',
        rating: 4.2,
        status: 'pending',
        products: ['Coffee', 'Snacks', 'Beverages'],
        totalOrders: 12,
        totalSpent: 15000,
        lastOrderDate: '2023-12-20',
        createdAt: '2023-11-10'
      }
    ];

    const mockProducts: SupplierProduct[] = [
      {
        id: 'PROD-SUP-001',
        name: 'Laptop Dell XPS 15',
        sku: 'DELL-XPS-15-001',
        unitPrice: 1299.99,
        minOrderQuantity: 5,
        leadTime: 7,
        supplierId: 'SUP-001'
      },
      {
        id: 'PROD-SUP-002',
        name: 'Office Chair Ergonomic',
        sku: 'CHAIR-ERGO-001',
        unitPrice: 299.99,
        minOrderQuantity: 10,
        leadTime: 14,
        supplierId: 'SUP-002'
      }
    ];

    setTimeout(() => {
      setSuppliers(mockSuppliers);
      setProducts(mockProducts);
      setLoading(false);
    }, 1000);
  }, []);

  const handleAddSupplier = () => {
    const newSupplier: Supplier = {
      id: `SUP-${Date.now()}`,
      ...formData,
      status: 'pending',
      products: [],
      totalOrders: 0,
      totalSpent: 0,
      lastOrderDate: '',
      createdAt: new Date().toISOString().split('T')[0]
    };

    setSuppliers(prev => [...prev, newSupplier]);
    setShowAddForm(false);
    setFormData({
      name: '',
      contactPerson: '',
      email: '',
      phone: '',
      address: '',
      category: 'general',
      paymentTerms: 'NET 30',
      rating: 5
    });
  };

  const handleUpdateSupplier = () => {
    if (!editingSupplier) return;

    setSuppliers(prev => prev.map(supplier => 
      supplier.id === editingSupplier.id 
        ? { ...supplier, ...formData }
        : supplier
    ));

    setEditingSupplier(null);
    setFormData({
      name: '',
      contactPerson: '',
      email: '',
      phone: '',
      address: '',
      category: 'general',
      paymentTerms: 'NET 30',
      rating: 5
    });
  };

  const handleDeleteSupplier = (supplierId: string) => {
    if (window.confirm('Are you sure you want to delete this supplier?')) {
      setSuppliers(prev => prev.filter(supplier => supplier.id !== supplierId));
    }
  };

  const handleStatusChange = (supplierId: string, newStatus: Supplier['status']) => {
    setSuppliers(prev => prev.map(supplier => 
      supplier.id === supplierId ? { ...supplier, status: newStatus } : supplier
    ));
  };

  const startEdit = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setFormData({
      name: supplier.name,
      contactPerson: supplier.contactPerson,
      email: supplier.email,
      phone: supplier.phone,
      address: supplier.address,
      category: supplier.category,
      paymentTerms: supplier.paymentTerms,
      rating: supplier.rating
    });
  };

  const totalSuppliers = suppliers.length;
  const activeSuppliers = suppliers.filter(s => s.status === 'active').length;
  const totalSpent = suppliers.reduce((sum, supplier) => sum + supplier.totalSpent, 0);

  if (loading) {
    return <div className="loading">Loading suppliers...</div>;
  }

  return (
    <div className="supplier-management">
      <div className="page-header">
        <h1>Supplier Management</h1>
        <p>Manage your suppliers and vendor relationships</p>
      </div>

      <div className="suppliers-stats">
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Suppliers</h3>
            <p>{totalSuppliers}</p>
          </div>
          <div className="stat-card">
            <h3>Active Suppliers</h3>
            <p>{activeSuppliers}</p>
          </div>
          <div className="stat-card">
            <h3>Pending Approval</h3>
            <p>{suppliers.filter(s => s.status === 'pending').length}</p>
          </div>
          <div className="stat-card">
            <h3>Total Spent</h3>
            <p>₵{totalSpent.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'suppliers' ? 'active' : ''}`}
          onClick={() => setActiveTab('suppliers')}
        >
          🏢 Suppliers ({suppliers.length})
        </button>
        <button 
          className={`tab ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
        📦 Supplier Products ({products.length})
        </button>
      </div>

      {activeTab === 'suppliers' && (
        <div className="suppliers-section">
          <div className="section-header">
            <button 
              className="btn-add"
              onClick={() => setShowAddForm(true)}
            >
              ➕ Add New Supplier
            </button>
          </div>

          {(showAddForm || editingSupplier) && (
            <div className="add-supplier-form">
              <h3>{editingSupplier ? 'Edit Supplier' : 'Add New Supplier'}</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label>Company Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Contact Person</label>
                  <input
                    type="text"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData(prev => ({ ...prev, contactPerson: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  >
                    <option value="general">General</option>
                    <option value="electronics">Electronics</option>
                    <option value="furniture">Furniture</option>
                    <option value="food">Food & Beverage</option>
                    <option value="clothing">Clothing</option>
                    <option value="raw_materials">Raw Materials</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Payment Terms</label>
                  <select
                    value={formData.paymentTerms}
                    onChange={(e) => setFormData(prev => ({ ...prev, paymentTerms: e.target.value }))}
                  >
                    <option value="COD">COD</option>
                    <option value="NET 15">NET 15</option>
                    <option value="NET 30">NET 30</option>
                    <option value="NET 60">NET 60</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Rating</label>
                  <select
                    value={formData.rating}
                    onChange={(e) => setFormData(prev => ({ ...prev, rating: parseFloat(e.target.value) }))}
                  >
                    <option value="5">5 Stars</option>
                    <option value="4.5">4.5 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="3.5">3.5 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="2.5">2.5 Stars</option>
                    <option value="2">2 Stars</option>
                    <option value="1">1 Star</option>
                  </select>
                </div>
              </div>
              <div className="form-actions">
                <button 
                  onClick={editingSupplier ? handleUpdateSupplier : handleAddSupplier}
                  className="btn-save"
                >
                  {editingSupplier ? '💾 Update Supplier' : '➕ Add Supplier'}
                </button>
                <button 
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingSupplier(null);
                    setFormData({
                      name: '',
                      contactPerson: '',
                      email: '',
                      phone: '',
                      address: '',
                      category: 'general',
                      paymentTerms: 'NET 30',
                      rating: 5
                    });
                  }}
                  className="btn-cancel"
                >
                  ❌ Cancel
                </button>
              </div>
            </div>
          )}

          <div className="suppliers-table" style={{ maxWidth: '100%', overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Supplier ID</th>
                  <th>Company Name</th>
                  <th>Contact Person</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Category</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Total Orders</th>
                  <th>Total Spent</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map(supplier => (
                  <tr key={supplier.id}>
                    <td>{supplier.id}</td>
                    <td>
                      <strong>{supplier.name}</strong>
                      <br />
                      <small>{supplier.address}</small>
                    </td>
                    <td>{supplier.contactPerson}</td>
                    <td>{supplier.email}</td>
                    <td>{supplier.phone}</td>
                    <td>{supplier.category}</td>
                    <td>
                      <span className="rating">
                        ⭐ {supplier.rating}
                      </span>
                    </td>
                    <td>
                      <span className={`status ${supplier.status}`}>
                        {supplier.status}
                      </span>
                    </td>
                    <td>{supplier.totalOrders}</td>
                    <td>${supplier.totalSpent.toLocaleString()}</td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          onClick={() => startEdit(supplier)}
                          className="btn-edit"
                          title="Edit Supplier"
                        >
                          ✏️
                        </button>
                        <select 
                          value={supplier.status}
                          onChange={(e) => handleStatusChange(supplier.id, e.target.value as Supplier['status'])}
                          className="status-select"
                        >
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                          <option value="pending">Pending</option>
                        </select>
                        <button 
                          onClick={() => handleDeleteSupplier(supplier.id)}
                          className="btn-delete"
                          title="Delete Supplier"
                        >
                          🗑️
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

      {activeTab === 'products' && (
        <div className="products-section">
          <div className="products-table" style={{ maxWidth: '100%', overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>SKU</th>
                  <th>Unit Price</th>
                  <th>Min Order Qty</th>
                  <th>Lead Time (days)</th>
                  <th>Supplier</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => {
                  const supplier = suppliers.find(s => s.id === product.supplierId);
                  return (
                    <tr key={product.id}>
                      <td>{product.name}</td>
                      <td>{product.sku}</td>
                      <td>${product.unitPrice.toFixed(2)}</td>
                      <td>{product.minOrderQuantity}</td>
                      <td>{product.leadTime}</td>
                      <td>{supplier?.name || 'Unknown'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupplierManagement;
