import React, { useState, useEffect } from 'react';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  category: string;
}

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: 'regular' | 'vip' | 'wholesale';
  discount: number;
}

interface PaymentMethod {
  id: string;
  name: string;
  type: 'cash' | 'card' | 'mobile_money' | 'bank_transfer';
  icon: string;
  enabled: boolean;
}

interface SuspendedSale {
  id: string;
  cart: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  customerName?: string;
  notes?: string;
  createdAt: string;
  createdBy: string;
}

interface POSScreenProps {
  onBack: () => void;
}

const POSScreen: React.FC<POSScreenProps> = ({ onBack }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [suspendedSales, setSuspendedSales] = useState<SuspendedSale[]>([]);
  const [showSuspendedSales, setShowSuspendedSales] = useState(false);
  const [suspendModalOpen, setSuspendModalOpen] = useState(false);
  const [suspendNotes, setSuspendNotes] = useState('');
  const [suspendCustomerName, setSuspendCustomerName] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isCartCollapsed, setIsCartCollapsed] = useState(false);

  // Add/remove body class when component mounts/unmounts
  useEffect(() => {
    document.body.classList.add('pos-active');
    return () => {
      document.body.classList.remove('pos-active');
    };
  }, []);

  const categories = [
    { id: 'all', name: 'All Products', icon: '📦' },
    { id: 'electronics', name: 'Electronics', icon: '📱' },
    { id: 'clothing', name: 'Clothing', icon: '👕' },
    { id: 'food', name: 'Food & Beverages', icon: '🍔' },
    { id: 'accessories', name: 'Accessories', icon: '⌚' },
    { id: 'home', name: 'Home & Garden', icon: '🏠' }
  ];

  const customers: Customer[] = [
    { id: 'CUST-001', name: 'John Doe', email: 'john@example.com', phone: '+233-20-123-4567', type: 'regular', discount: 0 },
    { id: 'CUST-002', name: 'Jane Smith', email: 'jane@example.com', phone: '+233-20-234-5678', type: 'vip', discount: 5 },
    { id: 'CUST-003', name: 'Acme Corp', email: 'orders@acme.com', phone: '+233-20-345-6789', type: 'wholesale', discount: 10 },
    { id: 'CUST-004', name: 'Bob Johnson', email: 'bob@example.com', phone: '+233-20-456-7890', type: 'regular', discount: 0 },
    { id: 'CUST-005', name: 'Mary Wilson', email: 'mary@example.com', phone: '+233-20-567-8901', type: 'vip', discount: 7.5 }
  ];

  const paymentMethods: PaymentMethod[] = [
    { id: 'cash', name: 'Cash', type: 'cash', icon: '💵', enabled: true },
    { id: 'card', name: 'Credit/Debit Card', type: 'card', icon: '💳', enabled: true },
    { id: 'momo', name: 'Mobile Money', type: 'mobile_money', icon: '📱', enabled: true },
    { id: 'bank', name: 'Bank Transfer', type: 'bank_transfer', icon: '🏦', enabled: false }
  ];

  const products = [
    { id: '1', name: 'Wireless Headphones', price: 79.99, category: 'electronics', stock: 45 },
    { id: '2', name: 'Smart Watch', price: 199.99, category: 'electronics', stock: 23 },
    { id: '3', name: 'T-Shirt', price: 24.99, category: 'clothing', stock: 120 },
    { id: '4', name: 'Jeans', price: 59.99, category: 'clothing', stock: 67 },
    { id: '5', name: 'Coffee', price: 3.99, category: 'food', stock: 200 },
    { id: '6', name: 'Sandwich', price: 8.99, category: 'food', stock: 50 },
    { id: '7', name: 'Phone Case', price: 15.99, category: 'accessories', stock: 89 },
    { id: '8', name: 'Wallet', price: 29.99, category: 'accessories', stock: 34 },
    { id: '9', name: 'Plant Pot', price: 12.99, category: 'home', stock: 78 },
    { id: '10', name: 'Kitchen Knife Set', price: 49.99, category: 'home', stock: 15 }
  ];

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const addToCart = (product: any) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      if (existingItem) {
        return prevCart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, {
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
        category: product.category
      }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prevCart => prevCart.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
    } else {
      setCart(prevCart =>
        prevCart.map(item =>
          item.id === id ? { ...item, quantity } : item
        )
      );
    }
  };

  const calculateSubtotal = () => {
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const discount = selectedCustomer ? (subtotal * selectedCustomer.discount) / 100 : 0;
    return subtotal - discount;
  };

  const calculateDiscount = () => {
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    return selectedCustomer ? (subtotal * selectedCustomer.discount) / 100 : 0;
  };

  const calculateTax = () => {
    return calculateSubtotal() * 0.08; // 8% tax
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax();
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      alert('Your cart is empty!');
      return;
    }
    
    if (!selectedCustomer) {
      alert('Please select a customer for this sale!');
      return;
    }
    
    if (!selectedPaymentMethod) {
      alert('Please select a payment method!');
      return;
    }
    
    const saleDetails = {
      customer: selectedCustomer.name,
      paymentMethod: selectedPaymentMethod.name,
      subtotal: calculateSubtotal().toFixed(2),
      discount: calculateDiscount().toFixed(2),
      tax: calculateTax().toFixed(2),
      total: calculateTotal().toFixed(2)
    };
    
    alert(`Sale completed successfully!\nCustomer: ${saleDetails.customer}\nPayment: ${saleDetails.paymentMethod}\nSubtotal: ₵${saleDetails.subtotal}\nDiscount: ₵${saleDetails.discount}\nTax: ₵${saleDetails.tax}\nTotal: ₵${saleDetails.total}`);
    
    // Reset sale
    setCart([]);
    setSelectedCustomer(null);
    setSelectedPaymentMethod(null);
  };

  const handleSuspendSale = () => {
    if (cart.length === 0) {
      alert('Your cart is empty! Cannot suspend an empty sale.');
      return;
    }
    setSuspendModalOpen(true);
  };

  const confirmSuspendSale = () => {
    const suspendedSale: SuspendedSale = {
      id: `SUS-${Date.now()}`,
      cart: [...cart],
      subtotal: calculateSubtotal(),
      tax: calculateTax(),
      total: calculateTotal(),
      customerName: suspendCustomerName || undefined,
      notes: suspendNotes || undefined,
      createdAt: new Date().toISOString(),
      createdBy: 'Current User' // In real app, this would be the logged-in user
    };

    setSuspendedSales(prev => [suspendedSale, ...prev]);
    setCart([]);
    setSuspendNotes('');
    setSuspendCustomerName('');
    setSuspendModalOpen(false);
    alert('Sale suspended successfully!');
  };

  const resumeSale = (suspendedSale: SuspendedSale) => {
    setCart(suspendedSale.cart);
    setShowSuspendedSales(false);
    // Remove the resumed sale from suspended list
    setSuspendedSales(prev => prev.filter(sale => sale.id !== suspendedSale.id));
  };

  const deleteSuspendedSale = (saleId: string) => {
    if (window.confirm('Are you sure you want to delete this suspended sale?')) {
      setSuspendedSales(prev => prev.filter(sale => sale.id !== saleId));
    }
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
    customer.email.toLowerCase().includes(customerSearch.toLowerCase()) ||
    customer.phone.includes(customerSearch)
  );

  const selectCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setShowCustomerModal(false);
    setCustomerSearch('');
  };

  const clearCustomer = () => {
    setSelectedCustomer(null);
  };

  const selectPaymentMethod = (method: PaymentMethod) => {
    setSelectedPaymentMethod(method);
    setShowPaymentModal(false);
  };

  return (
    <div className="pos-screen relative touch-manipulation">
      {/* Mobile Back Button */}
      <button 
        className="md:hidden absolute top-4 left-4 z-10 bg-white rounded-full p-2 shadow-lg border border-gray-200"
        onClick={onBack}
        aria-label="Go back"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      
      <div className="pos-main">
        {/* Left Side - Product Catalog */}
        <div className="pos-products">
          <div className="pos-search">
            <input
              type="text"
              placeholder="Search products..."
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="pos-categories">
            {categories.map(category => (
              <button
                key={category.id}
                className={`category-btn ${selectedCategory === category.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category.id)}
              >
                <span className="category-icon">{category.icon}</span>
                <span className="category-name">{category.name}</span>
              </button>
            ))}
          </div>

          <div className="product-grid">
            {filteredProducts.map(product => (
              <div 
                key={product.id} 
                className="product-card" 
                onClick={() => addToCart(product)}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  addToCart(product);
                }}
              >
                <div className="product-info">
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-price">₵{product.price.toFixed(2)}</p>
                  <p className="product-stock">Stock: {product.stock}</p>
                </div>
                <button 
                  className="add-to-cart-btn"
                  aria-label="Add to cart"
                >
                  +
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side - Cart */}
        <div className={`pos-cart ${isCartCollapsed ? 'h-auto' : ''}`}>
          <div className="cart-header">
            <div className="flex items-center gap-2">
              <h2>Shopping Cart</h2>
              <button 
                className="btn btn-sm btn-secondary md:hidden"
                onClick={() => setIsCartCollapsed(!isCartCollapsed)}
                aria-label={isCartCollapsed ? "Expand cart" : "Collapse cart"}
              >
                {isCartCollapsed ? '▼' : '▲'}
              </button>
            </div>
            <button className="clear-cart-btn" onClick={() => setCart([])}>Clear</button>
          </div>

          {!isCartCollapsed && (

          <div className="cart-content-wrapper">
            {/* Customer Selection */}
            <div className="customer-section">
              <div className="section-header">
                <h3>Customer</h3>
                <button className="btn btn-sm btn-secondary" onClick={() => setShowCustomerModal(true)}>
                  {selectedCustomer ? 'Change' : 'Select'}
                </button>
              </div>
              {selectedCustomer ? (
                <div className="customer-info">
                  <div className="customer-details">
                    <p className="customer-name">{selectedCustomer.name}</p>
                    <p className="customer-contact">{selectedCustomer.phone}</p>
                    <div className="customer-badges">
                      <span className={`customer-type ${selectedCustomer.type}`}>
                        {selectedCustomer.type.charAt(0).toUpperCase() + selectedCustomer.type.slice(1)}
                      </span>
                      {selectedCustomer.discount > 0 && (
                        <span className="discount-badge">{selectedCustomer.discount}% off</span>
                      )}
                    </div>
                  </div>
                  <button className="btn btn-sm btn-error" onClick={clearCustomer}>
                    Clear
                  </button>
                </div>
              ) : (
                null
              )}
            </div>

            <div className="cart-items">
              {cart.length === 0 ? (
                <div className="empty-cart">
                  <div className="empty-cart-icon">🛒</div>
                  <h3>Your cart is empty</h3>
                  <p>Add products to start a sale</p>
                </div>
              ) : (
                <div className="cart-items-list">
                  {cart.map(item => (
                    <div key={item.id} className="cart-item">
                      <div className="cart-item-image">
                        <div className="product-placeholder">
                          {item.category === 'electronics' && '📱'}
                          {item.category === 'clothing' && '👕'}
                          {item.category === 'food' && '🍔'}
                          {item.category === 'accessories' && '⌚'}
                          {item.category === 'home' && '🏠'}
                        </div>
                      </div>
                      <div className="cart-item-details">
                        <h4 className="cart-item-name">{item.name}</h4>
                        <p className="cart-item-price">₵{item.price.toFixed(2)}</p>
                        <p className="cart-item-category">{item.category}</p>
                      </div>
                      <div className="cart-item-quantity">
                        <label className="quantity-label">Qty</label>
                        <div className="quantity-controls">
                          <button
                            className="quantity-btn"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                          >
                            −
                          </button>
                          <span className="quantity">{item.quantity}</span>
                          <button
                            className="quantity-btn"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <div className="cart-item-total">
                        <p className="total-label">Total</p>
                        <p className="total-amount">₵{(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                      <button
                        className="remove-item-btn"
                        onClick={() => removeFromCart(item.id)}
                        title="Remove item"
                      >
                        🗑️
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="cart-summary">
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>₵{(cart.reduce((total, item) => total + (item.price * item.quantity), 0)).toFixed(2)}</span>
              </div>
              {selectedCustomer && selectedCustomer.discount > 0 && (
                <div className="summary-row discount">
                  <span>Discount ({selectedCustomer.discount}%):</span>
                  <span>-₵{calculateDiscount().toFixed(2)}</span>
                </div>
              )}
              <div className="summary-row">
                <span>Subtotal after discount:</span>
                <span>₵{calculateSubtotal().toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Tax (8%):</span>
                <span>₵{calculateTax().toFixed(2)}</span>
              </div>
              <div className="summary-row total">
                <span>Total:</span>
                <span>₵{calculateTotal().toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Method Selection */}
            <div className="payment-section">
              <div className="section-header">
                <h3>Payment Method</h3>
                <button className="btn btn-sm btn-secondary" onClick={() => setShowPaymentModal(true)}>
                  {selectedPaymentMethod ? 'Change' : 'Select'}
                </button>
              </div>
              {selectedPaymentMethod ? (
                <div className="payment-info">
                  <div className="payment-details">
                    <span className="payment-icon">{selectedPaymentMethod.icon}</span>
                    <span className="payment-name">{selectedPaymentMethod.name}</span>
                  </div>
                  <button className="btn btn-sm btn-error" onClick={() => setSelectedPaymentMethod(null)}>
                    Clear
                  </button>
                </div>
              ) : (
                null
              )}
            </div>

            <div className="cart-actions">
              <button 
                className="btn btn-secondary" 
                onClick={() => setShowSuspendedSales(!showSuspendedSales)}
              >
                {showSuspendedSales ? 'Hide Suspended' : `Suspended Sales (${suspendedSales.length})`}
              </button>
              <button className="btn btn-secondary" onClick={handleSuspendSale}>
                Suspend Sale
              </button>
              <button className="btn btn-primary" onClick={handleCheckout}>
                Complete Sale
              </button>
            </div>
          </div>
          )}
        </div>
      </div>

      {/* Customer Selection Modal */}
      {showCustomerModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Select Customer</h3>
              <button className="modal-close" onClick={() => setShowCustomerModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <input
                  type="text"
                  placeholder="Search customers by name, email, or phone..."
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  className="search-input"
                />
              </div>
              <div className="customer-list">
                {filteredCustomers.length === 0 ? (
                  <div className="no-customers">
                    <p>No customers found</p>
                  </div>
                ) : (
                  filteredCustomers.map(customer => (
                    <div 
                      key={customer.id} 
                      className="customer-card"
                      onClick={() => selectCustomer(customer)}
                    >
                      <div className="customer-card-info">
                        <h4>{customer.name}</h4>
                        <p>{customer.email}</p>
                        <p>{customer.phone}</p>
                      </div>
                      <div className="customer-card-badges">
                        <span className={`customer-type ${customer.type}`}>
                          {customer.type.charAt(0).toUpperCase() + customer.type.slice(1)}
                        </span>
                        {customer.discount > 0 && (
                          <span className="discount-badge">{customer.discount}% off</span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowCustomerModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Method Modal */}
      {showPaymentModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Select Payment Method</h3>
              <button className="modal-close" onClick={() => setShowPaymentModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="payment-methods-list">
                {paymentMethods.filter(method => method.enabled).map(method => (
                  <div 
                    key={method.id} 
                    className="payment-method-card"
                    onClick={() => selectPaymentMethod(method)}
                  >
                    <div className="payment-method-info">
                      <span className="payment-method-icon">{method.icon}</span>
                      <div className="payment-method-details">
                        <h4>{method.name}</h4>
                        <p className="payment-method-type">
                          {method.type.replace('_', ' ').charAt(0).toUpperCase() + method.type.replace('_', ' ').slice(1)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowPaymentModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      {suspendModalOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Suspend Sale</h3>
              <button className="modal-close" onClick={() => setSuspendModalOpen(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Customer Name (Optional)</label>
                <input
                  type="text"
                  value={suspendCustomerName}
                  onChange={(e) => setSuspendCustomerName(e.target.value)}
                  placeholder="Enter customer name"
                />
              </div>
              <div className="form-group">
                <label>Notes (Optional)</label>
                <textarea
                  value={suspendNotes}
                  onChange={(e) => setSuspendNotes(e.target.value)}
                  placeholder="Add any notes about this suspended sale"
                  rows={3}
                />
              </div>
              <div className="suspend-summary">
                <h4>Sale Summary:</h4>
                <p>Items: {cart.length}</p>
                <p>Subtotal: ₵{calculateSubtotal().toFixed(2)}</p>
                <p>Tax: ₵{calculateTax().toFixed(2)}</p>
                <p><strong>Total: ₵{calculateTotal().toFixed(2)}</strong></p>
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setSuspendModalOpen(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={confirmSuspendSale}>
                Suspend Sale
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Suspended Sales Panel */}
      {showSuspendedSales && (
        <div className="suspended-sales-panel">
          <div className="suspended-sales-header">
            <h3>Suspended Sales</h3>
            <button className="btn btn-secondary" onClick={() => setShowSuspendedSales(false)}>
              Close
            </button>
          </div>
          <div className="suspended-sales-list">
            {suspendedSales.length === 0 ? (
              <div className="no-suspended-sales">
                <p>No suspended sales found</p>
              </div>
            ) : (
              suspendedSales.map(sale => (
                <div key={sale.id} className="suspended-sale-card">
                  <div className="suspended-sale-info">
                    <div className="suspended-sale-header">
                      <h4>{sale.id}</h4>
                      <span className="suspended-sale-date">{formatDateTime(sale.createdAt)}</span>
                    </div>
                    {sale.customerName && (
                      <p className="suspended-sale-customer">Customer: {sale.customerName}</p>
                    )}
                    {sale.notes && (
                      <p className="suspended-sale-notes">Notes: {sale.notes}</p>
                    )}
                    <div className="suspended-sale-items">
                      <p>Items: {sale.cart.length}</p>
                      <p>Total: ₵{sale.total.toFixed(2)}</p>
                    </div>
                  </div>
                  <div className="suspended-sale-actions">
                    <button 
                      className="btn btn-primary btn-sm"
                      onClick={() => resumeSale(sale)}
                    >
                      Resume
                    </button>
                    <button 
                      className="btn btn-error btn-sm"
                      onClick={() => deleteSuspendedSale(sale.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default POSScreen;
