import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface DashboardCardProps {
  title: string;
  value: string;
  change: string;
  changeType: 'positive' | 'negative';
  icon: string;
  iconBg: string;
}

const DashboardCard: React.FC<DashboardCardProps> = ({ 
  title, value, change, changeType, icon, iconBg 
}) => {
  return (
    <div className="dashboard-card">
      <div className="card-header">
        <h3 className="card-title">{title}</h3>
        <div className="card-icon" style={{ background: iconBg }}>
          {icon}
        </div>
      </div>
      <div className="card-value">{value}</div>
      <div className={`card-change ${changeType}`}>
        {changeType === 'positive' ? '↑' : '↓'} {change}
      </div>
    </div>
  );
};

const DashboardHome: React.FC = () => {
  const { user } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week' | 'month' | 'year'>('today');

  // Sample sales data for different time periods
  const salesData = {
    today: [
      { time: '00:00', sales: 1200, orders: 8 },
      { time: '04:00', sales: 800, orders: 5 },
      { time: '08:00', sales: 2400, orders: 18 },
      { time: '12:00', sales: 3200, orders: 24 },
      { time: '16:00', sales: 2800, orders: 21 },
      { time: '20:00', sales: 1800, orders: 12 },
      { time: '23:59', sales: 600, orders: 4 }
    ],
    week: [
      { day: 'Mon', sales: 8500, orders: 62 },
      { day: 'Tue', sales: 9200, orders: 71 },
      { day: 'Wed', sales: 7800, orders: 58 },
      { day: 'Thu', sales: 10500, orders: 82 },
      { day: 'Fri', sales: 12300, orders: 95 },
      { day: 'Sat', sales: 14800, orders: 112 },
      { day: 'Sun', sales: 11600, orders: 89 }
    ],
    month: [
      { week: 'Week 1', sales: 42000, orders: 312 },
      { week: 'Week 2', sales: 48500, orders: 368 },
      { week: 'Week 3', sales: 51100, orders: 395 },
      { week: 'Week 4', sales: 46800, orders: 342 }
    ],
    year: [
      { month: 'Jan', sales: 185000, orders: 1420 },
      { month: 'Feb', sales: 172000, orders: 1280 },
      { month: 'Mar', sales: 198000, orders: 1510 },
      { month: 'Apr', sales: 215000, orders: 1680 },
      { month: 'May', sales: 238000, orders: 1820 },
      { month: 'Jun', sales: 245000, orders: 1890 },
      { month: 'Jul', sales: 268000, orders: 2050 },
      { month: 'Aug', sales: 252000, orders: 1920 },
      { month: 'Sep', sales: 238000, orders: 1780 },
      { month: 'Oct', sales: 245000, orders: 1850 },
      { month: 'Nov', sales: 268000, orders: 2080 },
      { month: 'Dec', sales: 295000, orders: 2280 }
    ]
  };

  const currentData = salesData[selectedPeriod];
  const dashboardCards = [
    {
      title: 'Total Sales',
      value: '₵24,563',
      change: '12.5%',
      changeType: 'positive' as const,
      icon: '💰',
      iconBg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    {
      title: 'Orders Today',
      value: '142',
      change: '8.2%',
      changeType: 'positive' as const,
      icon: '📦',
      iconBg: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    },
    {
      title: 'Active Customers',
      value: '1,284',
      change: '3.1%',
      changeType: 'positive' as const,
      icon: '👥',
      iconBg: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
    },
    {
      title: 'Low Stock Items',
      value: '8',
      change: '2 items',
      changeType: 'negative' as const,
      icon: '⚠️',
      iconBg: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
    }
  ];

  const recentOrders = [
    { id: 'ORD-001', customer: 'John Smith', amount: '₵156.00', status: 'Completed', time: '2 mins ago' },
    { id: 'ORD-002', customer: 'Sarah Johnson', amount: '₵89.50', status: 'Processing', time: '5 mins ago' },
    { id: 'ORD-003', customer: 'Mike Davis', amount: '₵234.75', status: 'Completed', time: '12 mins ago' },
    { id: 'ORD-004', customer: 'Emma Wilson', amount: '₵67.25', status: 'Pending', time: '18 mins ago' },
    { id: 'ORD-005', customer: 'Robert Brown', amount: '₵412.00', status: 'Completed', time: '25 mins ago' }
  ];

  const topProducts = [
    { name: 'Wireless Headphones', sales: 234, revenue: '₵23,400' },
    { name: 'Smart Watch', sales: 189, revenue: '₵18,900' },
    { name: 'Laptop Stand', sales: 156, revenue: '₵7,800' },
    { name: 'USB-C Hub', sales: 142, revenue: '₵4,260' },
    { name: 'Phone Case', sales: 128, revenue: '₵2,560' }
  ];

  return (
    <div className="dashboard-home">
      {/* Dashboard Cards */}
      <div className="dashboard-grid">
        {dashboardCards.map((card, index) => (
          <DashboardCard key={index} {...card} />
        ))}
      </div>

      {/* Charts Section */}
      <div className="chart-container">
        <div className="chart-header">
          <h2 className="chart-title">Sales Overview</h2>
          <div className="chart-filters">
            <button 
              className={`filter-btn ${selectedPeriod === 'today' ? 'active' : ''}`}
              onClick={() => setSelectedPeriod('today')}
            >
              Today
            </button>
            <button 
              className={`filter-btn ${selectedPeriod === 'week' ? 'active' : ''}`}
              onClick={() => setSelectedPeriod('week')}
            >
              Week
            </button>
            <button 
              className={`filter-btn ${selectedPeriod === 'month' ? 'active' : ''}`}
              onClick={() => setSelectedPeriod('month')}
            >
              Month
            </button>
            <button 
              className={`filter-btn ${selectedPeriod === 'year' ? 'active' : ''}`}
              onClick={() => setSelectedPeriod('year')}
            >
              Year
            </button>
          </div>
        </div>
        <div style={{ height: '300px', width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            {selectedPeriod === 'today' ? (
              <LineChart data={currentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip 
                  formatter={(value, name) => [
                    name === 'sales' ? `₵${value.toLocaleString()}` : value,
                    name === 'sales' ? 'Sales' : 'Orders'
                  ]}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="sales" 
                  stroke="#667eea" 
                  strokeWidth={2}
                  name="Sales"
                  dot={{ fill: '#667eea', r: 4 }}
                />
              </LineChart>
            ) : (
              <BarChart data={currentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey={selectedPeriod === 'week' ? 'day' : selectedPeriod === 'month' ? 'week' : 'month'} />
                <YAxis />
                <Tooltip 
                  formatter={(value, name) => [
                    name === 'sales' ? `₵${value.toLocaleString()}` : value,
                    name === 'sales' ? 'Sales' : 'Orders'
                  ]}
                />
                <Legend />
                <Bar dataKey="sales" fill="#667eea" name="Sales" />
                <Bar dataKey="orders" fill="#f093fb" name="Orders" />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tables Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
        {/* Recent Orders */}
        <div className="chart-container">
          <div className="chart-header">
            <h2 className="chart-title">Recent Orders</h2>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #e1e5e9' }}>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#666' }}>Order ID</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#666' }}>Customer</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#666' }}>Amount</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#666' }}>Status</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#666' }}>Time</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid #f1f3f4' }}>
                    <td style={{ padding: '12px', fontSize: '14px' }}>{order.id}</td>
                    <td style={{ padding: '12px', fontSize: '14px' }}>{order.customer}</td>
                    <td style={{ padding: '12px', fontSize: '14px', fontWeight: '600' }}>{order.amount}</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: '500',
                        background: order.status === 'Completed' ? '#d4edda' : order.status === 'Processing' ? '#fff3cd' : '#f8d7da',
                        color: order.status === 'Completed' ? '#155724' : order.status === 'Processing' ? '#856404' : '#721c24'
                      }}>
                        {order.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px', fontSize: '14px', color: '#666' }}>{order.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Products */}
        <div className="chart-container">
          <div className="chart-header">
            <h2 className="chart-title">Top Products</h2>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #e1e5e9' }}>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#666' }}>Product</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#666' }}>Sales</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#666' }}>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((product, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid #f1f3f4' }}>
                    <td style={{ padding: '12px', fontSize: '14px' }}>{product.name}</td>
                    <td style={{ padding: '12px', fontSize: '14px' }}>{product.sales}</td>
                    <td style={{ padding: '12px', fontSize: '14px', fontWeight: '600' }}>{product.revenue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Quick Actions - Only visible to super_admin and tenant_admin */}
      {user?.role === 'super_admin' || user?.role === 'tenant_admin' ? (
        <div className="chart-container">
          <div className="chart-header">
            <h2 className="chart-title">Quick Actions</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
            <button className="btn btn-primary" style={{ padding: '15px', borderRadius: '8px' }}>
              🛒 New Sale
            </button>
            <button className="btn" style={{ padding: '15px', borderRadius: '8px', background: '#f8f9fa', border: '1px solid #e1e5e9' }}>
              📦 Add Product
            </button>
            <button className="btn" style={{ padding: '15px', borderRadius: '8px', background: '#f8f9fa', border: '1px solid #e1e5e9' }}>
              👥 Add Customer
            </button>
            <button className="btn" style={{ padding: '15px', borderRadius: '8px', background: '#f8f9fa', border: '1px solid #e1e5e9' }}>
              📊 Generate Report
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default DashboardHome;
