import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTenant } from '../../contexts/TenantContext';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

interface SalesData {
  date: string;
  sales: number;
  orders: number;
  revenue: number;
  profit: number;
}

interface ProductData {
  name: string;
  sales: number;
  revenue: number;
  profit: number;
  stock: number;
}

interface CustomerData {
  name: string;
  orders: number;
  revenue: number;
  lastOrder: string;
}

interface ChannelData {
  name: string;
  orders: number;
  revenue: number;
  percentage: number;
}

interface AnalyticsDashboardProps {
  onBack: () => void;
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ onBack }) => {
  const { user, hasPermission } = useAuth();
  const { currentTenant, currentStore, stores } = useTenant();
  
  const [dateRange, setDateRange] = useState('7d');
  const [selectedStore, setSelectedStore] = useState('all');
  const [selectedMetric, setSelectedMetric] = useState('revenue');
  const [isLoading, setIsLoading] = useState(false);

  // Mock data - in real app, this would come from API
  const [salesData, setSalesData] = useState<SalesData[]>([
    { date: '2024-01-15', sales: 45, orders: 45, revenue: 2345.67, profit: 567.89 },
    { date: '2024-01-16', sales: 52, orders: 52, revenue: 2890.12, profit: 678.90 },
    { date: '2024-01-17', sales: 38, orders: 38, revenue: 1876.54, profit: 432.10 },
    { date: '2024-01-18', sales: 61, orders: 61, revenue: 3456.78, profit: 890.12 },
    { date: '2024-01-19', sales: 55, orders: 55, revenue: 2987.65, profit: 765.43 },
    { date: '2024-01-20', sales: 49, orders: 49, revenue: 2543.21, profit: 623.45 },
    { date: '2024-01-21', sales: 58, orders: 58, revenue: 3123.45, profit: 789.01 }
  ]);

  const [topProducts, setTopProducts] = useState<ProductData[]>([
    { name: 'Wireless Headphones', sales: 234, revenue: 18756.66, profit: 5626.99, stock: 45 },
    { name: 'Smart Watch', sales: 156, revenue: 31198.44, profit: 12479.38, stock: 23 },
    { name: 'Cotton T-Shirt', sales: 412, revenue: 10295.88, profit: 5147.94, stock: 120 },
    { name: 'Jeans', sales: 189, revenue: 11338.11, profit: 6802.87, stock: 67 },
    { name: 'Phone Case', sales: 298, revenue: 4765.02, profit: 2382.51, stock: 89 }
  ]);

  const [topCustomers, setTopCustomers] = useState<CustomerData[]>([
    { name: 'John Doe', orders: 23, revenue: 3456.78, lastOrder: '2024-01-21' },
    { name: 'Jane Smith', orders: 19, revenue: 2890.12, lastOrder: '2024-01-20' },
    { name: 'Bob Johnson', orders: 15, revenue: 2345.67, lastOrder: '2024-01-19' },
    { name: 'Alice Brown', orders: 14, revenue: 1987.65, lastOrder: '2024-01-18' },
    { name: 'Charlie Wilson', orders: 12, revenue: 1654.32, lastOrder: '2024-01-17' }
  ]);

  const [channelData, setChannelData] = useState<ChannelData[]>([
    { name: 'In-Store POS', orders: 234, revenue: 12345.67, percentage: 45.5 },
    { name: 'Online Store', orders: 189, revenue: 9876.54, percentage: 36.8 },
    { name: 'Mobile Sales', orders: 67, revenue: 3456.78, percentage: 13.1 },
    { name: 'Phone Orders', orders: 45, revenue: 2345.67, percentage: 4.6 }
  ]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const dateRanges = [
    { value: '24h', label: 'Last 24 Hours' },
    { value: '7d', label: 'Last 7 Days' },
    { value: '30d', label: 'Last 30 Days' },
    { value: '90d', label: 'Last 90 Days' },
    { value: '1y', label: 'Last Year' }
  ];

  const metrics = [
    { value: 'revenue', label: 'Revenue', icon: '💰' },
    { value: 'orders', label: 'Orders', icon: '📦' },
    { value: 'profit', label: 'Profit', icon: '📈' },
    { value: 'customers', label: 'Customers', icon: '👥' }
  ];

  useEffect(() => {
    loadAnalyticsData();
  }, [dateRange, selectedStore]);

  const loadAnalyticsData = async () => {
    setIsLoading(true);
    try {
      // In real app, this would fetch from API
      await new Promise(resolve => setTimeout(resolve, 1000));
      // Mock data update based on filters would go here
    } catch (error) {
      console.error('Failed to load analytics data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateKPIs = () => {
    const totalRevenue = salesData.reduce((sum, day) => sum + day.revenue, 0);
    const totalOrders = salesData.reduce((sum, day) => sum + day.orders, 0);
    const totalProfit = salesData.reduce((sum, day) => sum + day.profit, 0);
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    const previousPeriodRevenue = totalRevenue * 0.85; // Mock 15% growth
    const revenueGrowth = ((totalRevenue - previousPeriodRevenue) / previousPeriodRevenue) * 100;

    return {
      totalRevenue,
      totalOrders,
      totalProfit,
      avgOrderValue,
      revenueGrowth
    };
  };

  const kpis = calculateKPIs();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: currentTenant?.currency || 'GHS'
    }).format(amount);
  };

  const exportReport = (format: 'pdf' | 'excel') => {
    // In real app, this would generate and download the report
    alert(`Exporting report as ${format.toUpperCase()}...`);
  };

  if (!hasPermission('view_reports') && !hasPermission('manage_reports')) {
    return (
      <div className="access-denied">
        <h2>Access Denied</h2>
        <p>You don't have permission to view reports.</p>
        <button className="btn btn-primary" onClick={onBack}>Go Back</button>
      </div>
    );
  }

  return (
    <div className="analytics-dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <h1>Analytics Dashboard</h1>
          <div className="header-info">
            <span>{currentStore?.name || 'All Stores'}</span>
            <span>{new Date().toLocaleDateString()}</span>
          </div>
        </div>
        
        <div className="header-controls">
          <div className="filter-controls">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="filter-select"
            >
              {dateRanges.map(range => (
                <option key={range.value} value={range.value}>
                  {range.label}
                </option>
              ))}
            </select>
            
            {(user?.role === 'super_admin' || stores.length > 1) && (
              <select
                value={selectedStore}
                onChange={(e) => setSelectedStore(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Stores</option>
                {stores.map(store => (
                  <option key={store.id} value={store.id}>
                    {store.name}
                  </option>
                ))}
              </select>
            )}
          </div>
          
          <div className="export-controls">
            <button 
              className="btn btn-outline"
              onClick={() => exportReport('pdf')}
            >
              📄 Export PDF
            </button>
            <button 
              className="btn btn-outline"
              onClick={() => exportReport('excel')}
            >
              📊 Export Excel
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading analytics data...</p>
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-header">
                <span className="kpi-icon">💰</span>
                <span className="kpi-title">Total Revenue</span>
              </div>
              <div className="kpi-value">{formatCurrency(kpis.totalRevenue)}</div>
              <div className={`kpi-change ${kpis.revenueGrowth >= 0 ? 'positive' : 'negative'}`}>
                {kpis.revenueGrowth >= 0 ? '↑' : '↓'} {Math.abs(kpis.revenueGrowth).toFixed(1)}%
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-header">
                <span className="kpi-icon">📦</span>
                <span className="kpi-title">Total Orders</span>
              </div>
              <div className="kpi-value">{kpis.totalOrders.toLocaleString()}</div>
              <div className="kpi-change positive">
                ↑ 12.3% vs last period
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-header">
                <span className="kpi-icon">📈</span>
                <span className="kpi-title">Total Profit</span>
              </div>
              <div className="kpi-value">{formatCurrency(kpis.totalProfit)}</div>
              <div className="kpi-change positive">
                ↑ 8.7% vs last period
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-header">
                <span className="kpi-icon">🛒</span>
                <span className="kpi-title">Avg Order Value</span>
              </div>
              <div className="kpi-value">{formatCurrency(kpis.avgOrderValue)}</div>
              <div className="kpi-change positive">
                ↑ 3.2% vs last period
              </div>
            </div>
          </div>

          {/* Charts Grid */}
          <div className="charts-grid">
            {/* Sales Trend Chart */}
            <div className="chart-card">
              <div className="chart-header">
                <h3>Sales Trend</h3>
                <div className="chart-controls">
                  {metrics.map(metric => (
                    <button
                      key={metric.value}
                      className={`metric-btn ${selectedMetric === metric.value ? 'active' : ''}`}
                      onClick={() => setSelectedMetric(metric.value)}
                    >
                      {metric.icon} {metric.label}
                    </button>
                  ))}
                </div>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey={selectedMetric}
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Sales by Channel */}
            <div className="chart-card">
              <div className="chart-header">
                <h3>Sales by Channel</h3>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={channelData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }) => `${name} ${percentage.toFixed(1)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="revenue"
                  >
                    {channelData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Top Products */}
            <div className="chart-card">
              <div className="chart-header">
                <h3>Top Products</h3>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={topProducts.slice(0, 5)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Bar dataKey="revenue" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Daily Sales Comparison */}
            <div className="chart-card">
              <div className="chart-header">
                <h3>Daily Sales Comparison</h3>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Legend />
                  <Line type="monotone" dataKey="revenue" stroke="#3b82f6" name="Revenue" />
                  <Line type="monotone" dataKey="profit" stroke="#10b981" name="Profit" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Detailed Tables */}
          <div className="tables-grid">
            {/* Top Products Table */}
            <div className="table-card">
              <div className="table-header">
                <h3>Top Products</h3>
              </div>
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Sales</th>
                      <th>Revenue</th>
                      <th>Profit</th>
                      <th>Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topProducts.map((product, index) => (
                      <tr key={index}>
                        <td>{product.name}</td>
                        <td>{product.sales}</td>
                        <td>{formatCurrency(product.revenue)}</td>
                        <td>{formatCurrency(product.profit)}</td>
                        <td className={product.stock <= 10 ? 'low-stock' : ''}>
                          {product.stock}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Top Customers Table */}
            <div className="table-card">
              <div className="table-header">
                <h3>Top Customers</h3>
              </div>
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Orders</th>
                      <th>Revenue</th>
                      <th>Last Order</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topCustomers.map((customer, index) => (
                      <tr key={index}>
                        <td>{customer.name}</td>
                        <td>{customer.orders}</td>
                        <td>{formatCurrency(customer.revenue)}</td>
                        <td>{customer.lastOrder}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Channel Performance */}
          <div className="table-card">
            <div className="table-header">
              <h3>Channel Performance</h3>
            </div>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Channel</th>
                    <th>Orders</th>
                    <th>Revenue</th>
                    <th>Percentage</th>
                    <th>Avg Order Value</th>
                  </tr>
                </thead>
                <tbody>
                  {channelData.map((channel, index) => (
                    <tr key={index}>
                      <td>{channel.name}</td>
                      <td>{channel.orders}</td>
                      <td>{formatCurrency(channel.revenue)}</td>
                      <td>{channel.percentage.toFixed(1)}%</td>
                      <td>{formatCurrency(channel.revenue / channel.orders)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AnalyticsDashboard;
