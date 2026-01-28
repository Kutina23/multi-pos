import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';

interface Refund {
  id: string;
  returnId: string;
  orderId: string;
  customerId: string;
  amount: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  method: 'credit_card' | 'bank_transfer' | 'store_credit';
  date: string;
  processedDate?: string;
}

const RefundManagement: React.FC = () => {
  const { user } = useAuth();
  const [refunds, setRefunds] = useState<Refund[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data - replace with API call
    const mockRefunds: Refund[] = [
      {
        id: 'REF-001',
        returnId: 'RET-001',
        orderId: 'ORD-001',
        customerId: 'CUST-001',
        amount: 299.99,
        status: 'pending',
        method: 'credit_card',
        date: '2024-01-15'
      },
      {
        id: 'REF-002',
        returnId: 'RET-002',
        orderId: 'ORD-002',
        customerId: 'CUST-002',
        amount: 149.99,
        status: 'completed',
        method: 'bank_transfer',
        date: '2024-01-14',
        processedDate: '2024-01-16'
      },
      {
        id: 'REF-003',
        returnId: 'RET-003',
        orderId: 'ORD-003',
        customerId: 'CUST-003',
        amount: 89.99,
        status: 'processing',
        method: 'store_credit',
        date: '2024-01-13'
      }
    ];
    
    setTimeout(() => {
      setRefunds(mockRefunds);
      setLoading(false);
    }, 1000);
  }, []);

  const handleStatusUpdate = (refundId: string, newStatus: Refund['status']) => {
    setRefunds(prev => prev.map(refund => 
      refund.id === refundId ? { 
        ...refund, 
        status: newStatus,
        processedDate: newStatus === 'completed' ? new Date().toISOString().split('T')[0] : refund.processedDate
      } : refund
    ));
  };

  const totalRefundAmount = refunds.reduce((sum, refund) => sum + refund.amount, 0);

  if (loading) {
    return <div className="loading">Loading refunds...</div>;
  }

  return (
    <div className="refund-management">
      <div className="page-header">
        <h1>Refund Management</h1>
        <p>Process and track customer refunds</p>
      </div>

      <div className="refunds-stats">
        <div className="stat-card">
          <h3>Total Refund Amount</h3>
          <p>₵{totalRefundAmount.toFixed(2)}</p>
        </div>
        <div className="stat-card">
          <h3>Pending Refunds</h3>
          <p>{refunds.filter(r => r.status === 'pending').length}</p>
        </div>
        <div className="stat-card">
          <h3>Processing Refunds</h3>
          <p>{refunds.filter(r => r.status === 'processing').length}</p>
        </div>
        <div className="stat-card">
          <h3>Completed Refunds</h3>
          <p>{refunds.filter(r => r.status === 'completed').length}</p>
        </div>
      </div>

      <div className="refunds-table">
        <table>
          <thead>
            <tr>
              <th>Refund ID</th>
              <th>Return ID</th>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Status</th>
              <th>Date</th>
              <th>Processed Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {refunds.map(refund => (
              <tr key={refund.id}>
                <td>{refund.id}</td>
                <td>{refund.returnId}</td>
                <td>{refund.orderId}</td>
                <td>{refund.customerId}</td>
                <td>₵{refund.amount.toFixed(2)}</td>
                <td>
                  <span className="method">
                    {refund.method.replace('_', ' ')}
                  </span>
                </td>
                <td>
                  <span className={`status ${refund.status}`}>
                    {refund.status}
                  </span>
                </td>
                <td>{refund.date}</td>
                <td>{refund.processedDate || '-'}</td>
                <td>
                  {refund.status === 'pending' && (
                    <>
                      <button 
                        onClick={() => handleStatusUpdate(refund.id, 'processing')}
                        className="btn-process"
                      >
                        Process
                      </button>
                    </>
                  )}
                  {refund.status === 'processing' && (
                    <button 
                      onClick={() => handleStatusUpdate(refund.id, 'completed')}
                      className="btn-complete"
                    >
                      Complete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RefundManagement;
