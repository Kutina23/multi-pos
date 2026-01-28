import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';

interface Return {
  id: string;
  orderId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  productId: string;
  productName: string;
  productSku: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed' | 'refunded';
  refundMethod: 'cash' | 'card' | 'store_credit' | 'original_payment';
  refundAmount: number;
  restockFee: number;
  netRefund: number;
  notes: string;
  processedBy: string;
  processedDate: string;
  createdDate: string;
}

const ReturnManagement: React.FC = () => {
  const { user, hasPermission } = useAuth();
  const [returns, setReturns] = useState<Return[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewReturnModal, setShowNewReturnModal] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState<Return | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [formData, setFormData] = useState({
    orderId: '',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    productId: '',
    productName: '',
    productSku: '',
    quantity: 1,
    unitPrice: 0,
    reason: '',
    refundMethod: 'original_payment' as const,
    restockFee: 0,
    notes: ''
  });

  useEffect(() => {
    // Mock data - replace with API call
    const mockReturns: Return[] = [
      {
        id: 'RET-001',
        orderId: 'ORD-001',
        customerName: 'John Smith',
        customerEmail: 'john.smith@email.com',
        customerPhone: '+1-555-0101',
        productId: 'PROD-001',
        productName: 'Wireless Headphones',
        productSku: 'WH-001',
        quantity: 1,
        unitPrice: 299.99,
        totalAmount: 299.99,
        reason: 'Defective product - stopped working after 2 days',
        status: 'pending',
        refundMethod: 'original_payment',
        refundAmount: 299.99,
        restockFee: 0,
        netRefund: 299.99,
        notes: 'Customer provided receipt, original payment was via credit card',
        processedBy: '',
        processedDate: '',
        createdDate: '2024-01-15'
      },
      {
        id: 'RET-002',
        orderId: 'ORD-002',
        customerName: 'Sarah Johnson',
        customerEmail: 'sarah.j@email.com',
        customerPhone: '+1-555-0102',
        productId: 'PROD-002',
        productName: 'Smart Watch',
        productSku: 'SW-002',
        quantity: 1,
        unitPrice: 149.99,
        totalAmount: 149.99,
        reason: 'Wrong item delivered - ordered blue but received black',
        status: 'approved',
        refundMethod: 'store_credit',
        refundAmount: 149.99,
        restockFee: 5.00,
        netRefund: 144.99,
        notes: 'Exchange not available, customer opted for store credit',
        processedBy: user?.name || 'Staff Member',
        processedDate: '2024-01-14',
        createdDate: '2024-01-13'
      },
      {
        id: 'RET-003',
        orderId: 'ORD-003',
        customerName: 'Mike Wilson',
        customerEmail: 'mike.w@email.com',
        customerPhone: '+1-555-0103',
        productId: 'PROD-003',
        productName: 'Phone Case',
        productSku: 'PC-003',
        quantity: 2,
        unitPrice: 25.99,
        totalAmount: 51.98,
        reason: 'Item not as described - different material',
        status: 'completed',
        refundMethod: 'cash',
        refundAmount: 51.98,
        restockFee: 0,
        netRefund: 51.98,
        notes: 'Refund processed in cash at customer request',
        processedBy: user?.name || 'Staff Member',
        processedDate: '2024-01-12',
        createdDate: '2024-01-11'
      }
    ];
    
    setTimeout(() => {
      setReturns(mockReturns);
      setLoading(false);
    }, 1000);
  }, []);

  const handleStatusUpdate = (returnId: string, newStatus: Return['status']) => {
    const returnItem = returns.find(r => r.id === returnId);
    if (!returnItem) return;

    const updatedReturn = {
      ...returnItem,
      status: newStatus,
      processedBy: user?.name || 'Staff Member',
      processedDate: new Date().toISOString().split('T')[0]
    };

    setReturns(prev => prev.map(ret => 
      ret.id === returnId ? updatedReturn : ret
    ));

    // Show appropriate message
    switch (newStatus) {
      case 'approved':
        alert(`Return ${returnId} has been approved. Please process refund.`);
        break;
      case 'rejected':
        alert(`Return ${returnId} has been rejected. Customer will be notified.`);
        break;
      case 'completed':
        alert(`Return ${returnId} has been completed. Refund processed.`);
        break;
      case 'refunded':
        alert(`Return ${returnId} refund has been processed successfully.`);
        break;
    }
  };

  const handleCreateReturn = () => {
    const newReturn: Return = {
      id: `RET-${Date.now()}`,
      ...formData,
      totalAmount: formData.quantity * formData.unitPrice,
      refundAmount: formData.quantity * formData.unitPrice - formData.restockFee,
      netRefund: formData.quantity * formData.unitPrice - formData.restockFee,
      status: 'pending',
      processedBy: '',
      processedDate: '',
      createdDate: new Date().toISOString().split('T')[0]
    };

    setReturns(prev => [newReturn, ...prev]);
    setShowNewReturnModal(false);
    setFormData({
      orderId: '',
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      productId: '',
      productName: '',
      productSku: '',
      quantity: 1,
      unitPrice: 0,
      reason: '',
      refundMethod: 'original_payment',
      restockFee: 0,
      notes: ''
    });
    alert(`Return ${newReturn.id} has been created successfully.`);
  };

  const filteredReturns = returns.filter(returnItem => {
    const matchesSearch = returnItem.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         returnItem.customerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         returnItem.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         returnItem.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         returnItem.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || returnItem.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusOptions = [
    { value: 'all', label: 'All Statuses' },
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'completed', label: 'Completed' },
    { value: 'refunded', label: 'Refunded' }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return { color: '#f39c12', bg: '#fff3cd' };
      case 'approved': return { color: '#17a2b8', bg: '#d1ecf1' };
      case 'rejected': return { color: '#dc3545', bg: '#f8d7da' };
      case 'completed': return { color: '#28a745', bg: '#d4edda' };
      case 'refunded': return { color: '#6f42c1', bg: '#e2d9f3' };
      default: return { color: '#6c757d', bg: '#e2e3e5' };
    }
  };

  if (loading) {
    return <div className="loading">Loading returns...</div>;
  }

  return (
    <div className="return-management">
      <div className="page-header">
        <h1>Return Management</h1>
        <p>Manage customer returns and refunds</p>
        <button 
          className="btn btn-primary"
          onClick={() => setShowNewReturnModal(true)}
          disabled={!hasPermission('manage_returns')}
        >
          + New Return
        </button>
      </div>

      <div className="returns-filters">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search returns by customer, order, product, or return ID..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-controls">
          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {statusOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="returns-stats">
        <div className="stat-card">
          <h3>Pending Returns</h3>
          <p>{returns.filter(r => r.status === 'pending').length}</p>
        </div>
        <div className="stat-card">
          <h3>Approved Returns</h3>
          <p>{returns.filter(r => r.status === 'approved').length}</p>
        </div>
        <div className="stat-card">
          <h3>Completed Returns</h3>
          <p>{returns.filter(r => r.status === 'completed').length}</p>
        </div>
        <div className="stat-card">
          <h3>Total Refunded</h3>
          <p>₵{returns.filter(r => r.status === 'completed' || r.status === 'refunded')
            .reduce((sum, r) => sum + r.netRefund, 0).toFixed(2)}</p>
        </div>
      </div>

      <div className="returns-table" style={{ maxWidth: '100%', overflowX: 'auto' }}>
        <table>
          <thead>
            <tr>
              <th>Return ID</th>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Product</th>
              <th>Quantity</th>
              <th>Total Amount</th>
              <th>Refund Method</th>
              <th>Status</th>
              <th>Created Date</th>
              <th>Processed By</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredReturns.map(returnItem => (
              <tr key={returnItem.id}>
                <td className="return-id">#{returnItem.id}</td>
                <td>{returnItem.orderId}</td>
                <td>
                  <div className="customer-info">
                    <div className="customer-name">{returnItem.customerName}</div>
                    <div className="customer-email">{returnItem.customerEmail}</div>
                    <div className="customer-phone">{returnItem.customerPhone}</div>
                  </div>
                </td>
                <td>
                  <div className="product-info">
                    <div className="product-name">{returnItem.productName}</div>
                    <div className="product-sku">SKU: {returnItem.productSku}</div>
                  </div>
                </td>
                <td>{returnItem.quantity}</td>
                <td className="amount">₵{returnItem.totalAmount.toFixed(2)}</td>
                <td>
                  <span className="refund-method">
                    {returnItem.refundMethod.replace('_', ' ').toUpperCase()}
                  </span>
                </td>
                <td>
                  <span 
                    className="status-badge"
                    style={{
                      backgroundColor: getStatusColor(returnItem.status).bg,
                      color: getStatusColor(returnItem.status).color
                    }}
                  >
                    {returnItem.status.charAt(0).toUpperCase() + returnItem.status.slice(1)}
                  </span>
                </td>
                <td>{returnItem.createdDate}</td>
                <td>{returnItem.processedBy || '-'}</td>
                <td>
                  <div className="action-buttons">
                    <button 
                      className="btn btn-sm btn-info"
                      onClick={() => setSelectedReturn(returnItem)}
                    >
                      View
                    </button>
                    {returnItem.status === 'pending' && (
                      <>
                        <button 
                          onClick={() => handleStatusUpdate(returnItem.id, 'approved')}
                          className="btn btn-sm btn-success"
                          disabled={!hasPermission('manage_returns')}
                        >
                          Approve
                        </button>
                        <button 
                          onClick={() => handleStatusUpdate(returnItem.id, 'rejected')}
                          className="btn btn-sm btn-danger"
                          disabled={!hasPermission('manage_returns')}
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {returnItem.status === 'approved' && (
                      <button 
                        onClick={() => handleStatusUpdate(returnItem.id, 'completed')}
                        className="btn btn-sm btn-primary"
                        disabled={!hasPermission('manage_returns')}
                      >
                        Complete
                      </button>
                    )}
                    {returnItem.status === 'completed' && (
                      <button 
                        onClick={() => handleStatusUpdate(returnItem.id, 'refunded')}
                        className="btn btn-sm btn-success"
                        disabled={!hasPermission('manage_returns')}
                      >
                        Process Refund
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* New Return Modal */}
      {showNewReturnModal && (
        <div className="modal-overlay" onClick={() => setShowNewReturnModal(false)}>
          <div className="modal large-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Return</h2>
              <button className="modal-close" onClick={() => setShowNewReturnModal(false)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label>Order ID</label>
                  <input
                    type="text"
                    value={formData.orderId}
                    onChange={(e) => setFormData(prev => ({ ...prev, orderId: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Customer Name</label>
                  <input
                    type="text"
                    value={formData.customerName}
                    onChange={(e) => setFormData(prev => ({ ...prev, customerName: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Customer Email</label>
                  <input
                    type="email"
                    value={formData.customerEmail}
                    onChange={(e) => setFormData(prev => ({ ...prev, customerEmail: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Customer Phone</label>
                  <input
                    type="tel"
                    value={formData.customerPhone}
                    onChange={(e) => setFormData(prev => ({ ...prev, customerPhone: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Product Name</label>
                  <input
                    type="text"
                    value={formData.productName}
                    onChange={(e) => setFormData(prev => ({ ...prev, productName: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Product SKU</label>
                  <input
                    type="text"
                    value={formData.productSku}
                    onChange={(e) => setFormData(prev => ({ ...prev, productSku: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.quantity}
                    onChange={(e) => setFormData(prev => ({ ...prev, quantity: parseInt(e.target.value) || 1 }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Unit Price</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.unitPrice}
                    onChange={(e) => setFormData(prev => ({ ...prev, unitPrice: parseFloat(e.target.value) || 0 }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Refund Method</label>
                  <select
                    value={formData.refundMethod}
                    onChange={(e) => setFormData(prev => ({ ...prev, refundMethod: e.target.value as any }))}
                  >
                    <option value="original_payment">Original Payment Method</option>
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="store_credit">Store Credit</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Restock Fee</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.restockFee}
                    onChange={(e) => setFormData(prev => ({ ...prev, restockFee: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
                <div className="form-group full-width">
                  <label>Reason for Return</label>
                  <textarea
                    value={formData.reason}
                    onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
                    rows={3}
                    required
                  />
                </div>
                <div className="form-group full-width">
                  <label>Notes</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                    rows={2}
                  />
                </div>
              </div>
              
              {formData.quantity > 0 && formData.unitPrice > 0 && (
                <div className="return-summary">
                  <h4>Return Summary</h4>
                  <div className="summary-row">
                    <span>Total Amount:</span>
                    <span>₵{(formData.quantity * formData.unitPrice).toFixed(2)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Restock Fee:</span>
                    <span>₵{formData.restockFee.toFixed(2)}</span>
                  </div>
                  <div className="summary-row total">
                    <span>Net Refund:</span>
                    <span>₵{((formData.quantity * formData.unitPrice) - formData.restockFee).toFixed(2)}</span>
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowNewReturnModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleCreateReturn}>
                Create Return
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Return Details Modal */}
      {selectedReturn && (
        <div className="modal-overlay" onClick={() => setSelectedReturn(null)}>
          <div className="modal large-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Return Details - #{selectedReturn.id}</h2>
              <button className="modal-close" onClick={() => setSelectedReturn(null)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="return-details">
                <div className="details-grid">
                  <div className="info-section">
                    <h3>Customer Information</h3>
                    <p><strong>Name:</strong> {selectedReturn.customerName}</p>
                    <p><strong>Email:</strong> {selectedReturn.customerEmail}</p>
                    <p><strong>Phone:</strong> {selectedReturn.customerPhone}</p>
                  </div>
                  <div className="info-section">
                    <h3>Order Information</h3>
                    <p><strong>Order ID:</strong> {selectedReturn.orderId}</p>
                    <p><strong>Created Date:</strong> {selectedReturn.createdDate}</p>
                    <p><strong>Processed Date:</strong> {selectedReturn.processedDate || 'Not processed'}</p>
                    <p><strong>Processed By:</strong> {selectedReturn.processedBy || 'Not processed'}</p>
                  </div>
                  <div className="info-section">
                    <h3>Product Information</h3>
                    <p><strong>Product:</strong> {selectedReturn.productName}</p>
                    <p><strong>SKU:</strong> {selectedReturn.productSku}</p>
                    <p><strong>Quantity:</strong> {selectedReturn.quantity}</p>
                    <p><strong>Unit Price:</strong>₵{selectedReturn.unitPrice.toFixed(2)}</p>
                  </div>
                  <div className="info-section">
                    <h3>Return Information</h3>
                    <p><strong>Reason:</strong> {selectedReturn.reason}</p>
                    <p><strong>Refund Method:</strong> {selectedReturn.refundMethod.replace('_', ' ').toUpperCase()}</p>
                    <p><strong>Status:</strong> {selectedReturn.status}</p>
                    <p><strong>Notes:</strong> {selectedReturn.notes || 'No notes'}</p>
                  </div>
                </div>
                
                <div className="financial-summary">
                  <h4>Financial Summary</h4>
                  <div className="summary-row">
                    <span>Total Amount:</span>
                    <span>₵{selectedReturn.totalAmount.toFixed(2)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Restock Fee:</span>
                    <span>₵{selectedReturn.restockFee.toFixed(2)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Refund Amount:</span>
                    <span>₵{selectedReturn.refundAmount.toFixed(2)}</span>
                  </div>
                  <div className="summary-row total">
                    <span>Net Refund:</span>
                    <span>₵{selectedReturn.netRefund.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setSelectedReturn(null)}>
                Close
              </button>
              {selectedReturn.status === 'pending' && hasPermission('manage_returns') && (
                <>
                  <button 
                    className="btn btn-success"
                    onClick={() => {
                      handleStatusUpdate(selectedReturn.id, 'approved');
                      setSelectedReturn(null);
                    }}
                  >
                    Approve Return
                  </button>
                  <button 
                    className="btn btn-danger"
                    onClick={() => {
                      handleStatusUpdate(selectedReturn.id, 'rejected');
                      setSelectedReturn(null);
                    }}
                  >
                    Reject Return
                  </button>
                </>
              )}
              {selectedReturn.status === 'approved' && hasPermission('manage_returns') && (
                <button 
                  className="btn btn-primary"
                  onClick={() => {
                    handleStatusUpdate(selectedReturn.id, 'completed');
                    setSelectedReturn(null);
                  }}
                >
                  Complete Return
                </button>
              )}
              {selectedReturn.status === 'completed' && hasPermission('manage_returns') && (
                <button 
                  className="btn btn-success"
                  onClick={() => {
                    handleStatusUpdate(selectedReturn.id, 'refunded');
                    setSelectedReturn(null);
                  }}
                >
                  Process Refund
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReturnManagement;
