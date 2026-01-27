import React, { useState } from 'react';

interface Sale {
  id: string;
  customerName: string;
  customerEmail: string;
  items: SaleItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'mobile_money' | 'store_account';
  paymentStatus: 'pending' | 'completed' | 'failed' | 'refunded';
  saleDate: string;
  cashier: string;
  store: string;
}

interface SaleItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  total: number;
}

interface SalesManagementProps {
  onBack: () => void;
}

const SalesManagement: React.FC<SalesManagementProps> = ({ onBack }) => {
  const [sales, setSales] = useState<Sale[]>([
    {
      id: '1',
      customerName: 'John Smith',
      customerEmail: 'john.smith@email.com',
      items: [
        { id: '1', name: 'Wireless Headphones', price: 79.99, quantity: 1, total: 79.99 },
        { id: '2', name: 'Phone Case', price: 15.99, quantity: 2, total: 31.98 }
      ],
      subtotal: 111.97,
      tax: 8.96,
      total: 120.93,
      paymentMethod: 'card',
      paymentStatus: 'completed',
      saleDate: '2024-01-20 14:30:00',
      cashier: 'John Doe',
      store: 'Main Store'
    },
    {
      id: '2',
      customerName: 'Sarah Johnson',
      customerEmail: 'sarah.j@email.com',
      items: [
        { id: '3', name: 'Smart Watch', price: 199.99, quantity: 1, total: 199.99 }
      ],
      subtotal: 199.99,
      tax: 16.00,
      total: 215.99,
      paymentMethod: 'mobile_money',
      paymentStatus: 'completed',
      saleDate: '2024-01-20 15:45:00',
      cashier: 'Jane Smith',
      store: 'Main Store'
    },
    {
      id: '3',
      customerName: 'Mike Wilson',
      customerEmail: 'mike.w@email.com',
      items: [
        { id: '4', name: 'T-Shirt', price: 24.99, quantity: 3, total: 74.97 },
        { id: '5', name: 'Jeans', price: 59.99, quantity: 1, total: 59.99 }
      ],
      subtotal: 134.96,
      tax: 10.80,
      total: 145.76,
      paymentMethod: 'cash',
      paymentStatus: 'completed',
      saleDate: '2024-01-20 16:20:00',
      cashier: 'John Doe',
      store: 'Main Store'
    },
    {
      id: '4',
      customerName: 'Emily Davis',
      customerEmail: 'emily.d@email.com',
      items: [
        { id: '6', name: 'Kitchen Knife Set', price: 49.99, quantity: 1, total: 49.99 }
      ],
      subtotal: 49.99,
      tax: 4.00,
      total: 53.99,
      paymentMethod: 'store_account',
      paymentStatus: 'completed',
      saleDate: '2024-01-20 17:10:00',
      cashier: 'Jane Smith',
      store: 'Main Store'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [showNewSaleModal, setShowNewSaleModal] = useState(false);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [suspendedSales, setSuspendedSales] = useState<Sale[]>([]);

  const paymentMethods = [
    { value: 'all', label: 'All Payment Methods' },
    { value: 'cash', label: 'Cash' },
    { value: 'card', label: 'Card' },
    { value: 'mobile_money', label: 'Mobile Money' },
    { value: 'store_account', label: 'Store Account' }
  ];

  const statuses = [
    { value: 'all', label: 'All Statuses' },
    { value: 'pending', label: 'Pending' },
    { value: 'completed', label: 'Completed' },
    { value: 'failed', label: 'Failed' },
    { value: 'refunded', label: 'Refunded' }
  ];

  const filteredSales = sales.filter(sale => {
    const matchesSearch = sale.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         sale.customerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         sale.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         sale.items.some(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesPaymentMethod = selectedPaymentMethod === 'all' || sale.paymentMethod === selectedPaymentMethod;
    const matchesStatus = selectedStatus === 'all' || sale.paymentStatus === selectedStatus;
    return matchesSearch && matchesPaymentMethod && matchesStatus;
  });

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'cash': return '💵';
      case 'card': return '💳';
      case 'mobile_money': return '📱';
      case 'store_account': return '🏪';
      default: return '💰';
    }
  };

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case 'cash': return 'Cash';
      case 'card': return 'Card';
      case 'mobile_money': return 'Mobile Money';
      case 'store_account': return 'Store Account';
      default: return method;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return { color: '#27ae60', bg: '#d4edda' };
      case 'pending': return { color: '#f39c12', bg: '#fff3cd' };
      case 'failed': return { color: '#e74c3c', bg: '#f8d7da' };
      case 'refunded': return { color: '#6c757d', bg: '#e2e3e5' };
      default: return { color: '#6c757d', bg: '#e2e3e5' };
    }
  };

  const handleSuspendSale = (sale: Sale) => {
    const suspendedSale = {
      ...sale,
      paymentStatus: 'pending' as const,
      id: `SUS-${Date.now()}`
    };
    setSuspendedSales([...suspendedSales, suspendedSale]);
    setSales(sales.filter(s => s.id !== sale.id));
    alert(`Sale ${sale.id} has been suspended`);
  };

  const handleResumeSale = (suspendedSale: Sale) => {
    const resumedSale = {
      ...suspendedSale,
      id: `RES-${Date.now()}`
    };
    setSales([...sales, resumedSale]);
    setSuspendedSales(suspendedSales.filter(s => s.id !== suspendedSale.id));
    alert(`Sale ${suspendedSale.id} has been resumed`);
  };

  const totalSales = filteredSales.reduce((sum, sale) => sum + sale.total, 0);
  const totalTax = filteredSales.reduce((sum, sale) => sum + sale.tax, 0);

  return (
    <div className="sales-management">
      <div className="sales-filters">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search sales by customer, email, ID, or product..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-controls">
          <select
            className="filter-select"
            value={selectedPaymentMethod}
            onChange={(e) => setSelectedPaymentMethod(e.target.value)}
          >
            {paymentMethods.map(method => (
              <option key={method.value} value={method.value}>
                {method.label}
              </option>
            ))}
          </select>
          <select
            className="filter-select"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            {statuses.map(status => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
          <button className="btn btn-primary" onClick={() => setShowNewSaleModal(true)}>
            + New Sale
          </button>
        </div>
      </div>

      <div className="sales-table-container" style={{ maxWidth: '100%', overflowX: 'auto' }}>
        <table className="sales-table">
          <thead>
            <tr>
              <th>Sale ID</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Payment Method</th>
              <th>Status</th>
              <th>Date & Time</th>
              <th>Cashier</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredSales.map(sale => (
              <tr key={sale.id}>
                <td className="sale-id">#{sale.id}</td>
                <td>
                  <div className="customer-info">
                    <div className="customer-name">{sale.customerName}</div>
                    <div className="customer-email">{sale.customerEmail}</div>
                  </div>
                </td>
                <td>
                  <div className="items-list">
                    {sale.items.map((item, index) => (
                      <div key={item.id} className="item-row">
                        <span className="item-name">{item.name}</span>
                        <span className="item-details">
                          {item.quantity} × ₵{item.price.toFixed(2)} = ₵{item.total.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </td>
                <td className="sale-total">₵{sale.total.toFixed(2)}</td>
                <td>
                  <div className="payment-method" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '16px' }}>{getPaymentMethodIcon(sale.paymentMethod)}</span>
                    <span style={{ fontSize: '14px', fontWeight: '500' }}>{getPaymentMethodLabel(sale.paymentMethod)}</span>
                  </div>
                </td>
                <td>
                  <span 
                    className="status-badge"
                    style={{
                      backgroundColor: getStatusColor(sale.paymentStatus).bg,
                      color: getStatusColor(sale.paymentStatus).color
                    }}
                  >
                    {sale.paymentStatus.charAt(0).toUpperCase() + sale.paymentStatus.slice(1)}
                  </span>
                </td>
                <td className="sale-date">{sale.saleDate}</td>
                <td>{sale.cashier}</td>
                <td>
                  <div className="action-buttons">
                    <button 
                      className="btn btn-sm btn-secondary"
                      onClick={() => setSelectedSale(sale)}
                    >
                      View
                    </button>
                    <button 
                      className="btn btn-sm btn-warning"
                      onClick={() => handleSuspendSale(sale)}
                      disabled={sale.paymentStatus !== 'completed'}
                    >
                      Suspend
                    </button>
                    <button 
                      className="btn btn-sm btn-primary"
                      onClick={() => {/* Handle receipt print */}}
                    >
                      Receipt
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {suspendedSales.length > 0 && (
        <div className="suspended-sales-section">
          <h3>Suspended Sales ({suspendedSales.length})</h3>
          <div className="sales-table-container" style={{ maxWidth: '100%', overflowX: 'auto' }}>
            <table className="sales-table">
              <thead>
                <tr>
                  <th>Sale ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment Method</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {suspendedSales.map(sale => (
                  <tr key={sale.id}>
                    <td className="sale-id">{sale.id}</td>
                    <td>
                      <div className="customer-info">
                        <div className="customer-name">{sale.customerName}</div>
                        <div className="customer-email">{sale.customerEmail}</div>
                      </div>
                    </td>
                    <td>
                      <div className="items-list">
                        {sale.items.map((item, index) => (
                          <div key={item.id} className="item-row">
                            <span className="item-name">{item.name}</span>
                            <span className="item-details">
                              {item.quantity} × ₵{item.price.toFixed(2)} = ₵{item.total.toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="sale-total">₵{sale.total.toFixed(2)}</td>
                    <td>
                      <div className="payment-method" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '16px' }}>{getPaymentMethodIcon(sale.paymentMethod)}</span>
                        <span style={{ fontSize: '14px', fontWeight: '500' }}>{getPaymentMethodLabel(sale.paymentMethod)}</span>
                      </div>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="btn btn-sm btn-success"
                          onClick={() => handleResumeSale(sale)}
                        >
                          Resume
                        </button>
                        <button 
                          className="btn btn-sm btn-danger"
                          onClick={() => {
                            setSuspendedSales(suspendedSales.filter(s => s.id !== sale.id));
                            alert(`Sale ${sale.id} has been deleted`);
                          }}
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

      {selectedSale && (
        <div className="modal-overlay" onClick={() => setSelectedSale(null)}>
          <div className="modal large-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Sale Details - #{selectedSale.id}</h2>
              <button className="modal-close" onClick={() => setSelectedSale(null)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="sale-details">
                <div className="sale-info-grid">
                  <div className="info-section">
                    <h3>Customer Information</h3>
                    <p><strong>Name:</strong> {selectedSale.customerName}</p>
                    <p><strong>Email:</strong> {selectedSale.customerEmail}</p>
                  </div>
                  <div className="info-section">
                    <h3>Sale Information</h3>
                    <p><strong>Date:</strong> {selectedSale.saleDate}</p>
                    <p><strong>Cashier:</strong> {selectedSale.cashier}</p>
                    <p><strong>Store:</strong> {selectedSale.store}</p>
                  </div>
                  <div className="info-section">
                    <h3>Payment Information</h3>
                    <p><strong>Method:</strong> {getPaymentMethodLabel(selectedSale.paymentMethod)}</p>
                    <p><strong>Status:</strong> {selectedSale.paymentStatus}</p>
                  </div>
                </div>
                
                <div className="sale-items-section">
                  <h3>Items Purchased</h3>
                  <table className="items-table">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedSale.items.map(item => (
                        <tr key={item.id}>
                          <td>{item.name}</td>
                          <td>₵{item.price.toFixed(2)}</td>
                          <td>{item.quantity}</td>
                          <td>₵{item.total.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  
                  <div className="sale-summary">
                    <div className="summary-row">
                      <span>Subtotal:</span>
                      <span>₵{selectedSale.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="summary-row">
                      <span>Tax:</span>
                      <span>₵{selectedSale.tax.toFixed(2)}</span>
                    </div>
                    <div className="summary-row total">
                      <span>Total:</span>
                      <span>₵{selectedSale.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setSelectedSale(null)}>
                Close
              </button>
              <button className="btn btn-primary">
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesManagement;
