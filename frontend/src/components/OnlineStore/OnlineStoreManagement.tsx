import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  stock: number;
  onlineStatus: 'active' | 'inactive' | 'out_of_stock';
  image?: string;
}

interface OnlineOrder {
  id: string;
  customerName: string;
  customerEmail: string;
  items: Product[];
  totalAmount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  orderDate: string;
  shippingAddress: string;
}

const OnlineStoreManagement: React.FC = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OnlineOrder[]>([]);
  const [activeTab, setActiveTab] = useState<'products' | 'orders'>('products');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data - replace with API call
    const mockProducts: Product[] = [
      {
        id: 'PROD-001',
        name: 'Wireless Headphones',
        price: 99.99,
        category: 'Electronics',
        stock: 50,
        onlineStatus: 'active'
      },
      {
        id: 'PROD-002',
        name: 'Laptop Stand',
        price: 29.99,
        category: 'Accessories',
        stock: 0,
        onlineStatus: 'out_of_stock'
      },
      {
        id: 'PROD-003',
        name: 'USB-C Cable',
        price: 14.99,
        category: 'Electronics',
        stock: 100,
        onlineStatus: 'active'
      }
    ];

    const mockOrders: OnlineOrder[] = [
      {
        id: 'ORD-001',
        customerName: 'John Doe',
        customerEmail: 'john@example.com',
        items: [mockProducts[0], mockProducts[2]],
        totalAmount: 114.98,
        status: 'pending',
        orderDate: '2024-01-15',
        shippingAddress: '123 Main St, City, State 12345'
      },
      {
        id: 'ORD-002',
        customerName: 'Jane Smith',
        customerEmail: 'jane@example.com',
        items: [mockProducts[2]],
        totalAmount: 14.99,
        status: 'shipped',
        orderDate: '2024-01-14',
        shippingAddress: '456 Oak Ave, Town, State 67890'
      }
    ];
    
    setTimeout(() => {
      setProducts(mockProducts);
      setOrders(mockOrders);
      setLoading(false);
    }, 1000);
  }, []);

  const toggleProductStatus = (productId: string) => {
    setProducts(prev => prev.map(product => {
      if (product.id === productId) {
        if (product.stock === 0) return product;
        return {
          ...product,
          onlineStatus: product.onlineStatus === 'active' ? 'inactive' : 'active'
        };
      }
      return product;
    }));
  };

  const updateOrderStatus = (orderId: string, newStatus: OnlineOrder['status']) => {
    setOrders(prev => prev.map(order => 
      order.id === orderId ? { ...order, status: newStatus } : order
    ));
  };

  if (loading) {
    return <div className="loading">Loading online store...</div>;
  }

  return (
    <div className="online-store-management">
      <div className="page-header">
        <h1>Online Store Management</h1>
        <p>Manage your e-commerce operations</p>
      </div>

      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          Products ({products.length})
        </button>
        <button 
          className={`tab ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          Orders ({orders.length})
        </button>
      </div>

      {activeTab === 'products' && (
        <div className="products-section">
          <div className="products-stats">
            <div className="stat-card">
              <h3>Active Products</h3>
              <p>{products.filter(p => p.onlineStatus === 'active').length}</p>
            </div>
            <div className="stat-card">
              <h3>Inactive Products</h3>
              <p>{products.filter(p => p.onlineStatus === 'inactive').length}</p>
            </div>
            <div className="stat-card">
              <h3>Out of Stock</h3>
              <p>{products.filter(p => p.onlineStatus === 'out_of_stock').length}</p>
            </div>
          </div>

          <div className="products-table">
            <table>
              <thead>
                <tr>
                  <th>Product ID</th>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Online Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => (
                  <tr key={product.id}>
                    <td>{product.id}</td>
                    <td>{product.name}</td>
                    <td>₵{product.price.toFixed(2)}</td>
                    <td>{product.category}</td>
                    <td>{product.stock}</td>
                    <td>
                      <span className={`status ${product.onlineStatus}`}>
                        {product.onlineStatus.replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      <button 
                        onClick={() => toggleProductStatus(product.id)}
                        className="btn-toggle"
                        disabled={product.stock === 0}
                      >
                        {product.onlineStatus === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="orders-section">
          <div className="orders-stats">
            <div className="stat-card">
              <h3>Pending Orders</h3>
              <p>{orders.filter(o => o.status === 'pending').length}</p>
            </div>
            <div className="stat-card">
              <h3>Processing Orders</h3>
              <p>{orders.filter(o => o.status === 'processing').length}</p>
            </div>
            <div className="stat-card">
              <h3>Shipped Orders</h3>
              <p>{orders.filter(o => o.status === 'shipped').length}</p>
            </div>
            <div className="stat-card">
              <h3>Total Revenue</h3>
              <p>₵{orders.reduce((sum, order) => sum + order.totalAmount, 0).toFixed(2)}</p>
            </div>
          </div>

          <div className="orders-table">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td>{order.customerName}</td>
                    <td>{order.customerEmail}</td>
                    <td>{order.items.length} items</td>
                    <td>₵{order.totalAmount.toFixed(2)}</td>
                    <td>
                      <span className={`status ${order.status}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>{order.orderDate}</td>
                    <td>
                      {order.status === 'pending' && (
                        <button 
                          onClick={() => updateOrderStatus(order.id, 'processing')}
                          className="btn-process"
                        >
                          Process
                        </button>
                      )}
                      {order.status === 'processing' && (
                        <button 
                          onClick={() => updateOrderStatus(order.id, 'shipped')}
                          className="btn-ship"
                        >
                          Ship
                        </button>
                      )}
                      {order.status === 'shipped' && (
                        <button 
                          onClick={() => updateOrderStatus(order.id, 'delivered')}
                          className="btn-deliver"
                        >
                          Mark Delivered
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default OnlineStoreManagement;
