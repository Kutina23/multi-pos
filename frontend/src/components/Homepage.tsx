import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface LoginFormData {
  email: string;
  password: string;
  tenantId: string;
}

interface HomepageProps {
  onLogin: () => void;
}

const Homepage: React.FC<HomepageProps> = ({ onLogin }) => {
  const { login } = useAuth();
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
    tenantId: ''
  });

  const [errors, setErrors] = useState<Partial<LoginFormData>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field when user starts typing
    if (errors[name as keyof LoginFormData]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<LoginFormData> = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!formData.tenantId) {
      // Tenant ID is optional - remove validation
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const success = await login(formData.email, formData.password, formData.tenantId);
      
      if (success) {
        onLogin();
      } else {
        alert('Login failed. Please check your credentials.');
      }
    } catch (error) {
      console.error('Login error:', error);
      alert('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="homepage">
      <div className="homepage-container">
        <div className="homepage-row">
          {/* Left Side - Logo and Description */}
          <div className="homepage-left fade-in">
            <div className="logo-container">
              <div className="logo"><img src="" alt="" />POS</div>
              <h1 className="logo-text">Multi-POS</h1>
              <p className="logo-subtitle">Multi-Tenant Point of Sale System</p>
            </div>
            
            <div className="description">
              <p>
                Empower your business with our comprehensive multi-channel POS solution. 
                Manage in-store sales, online orders, mobile sales, and more from a single platform.
              </p>
            </div>

            <div className="features">
              <div className="feature-item">
                <div className="feature-icon">✓</div>
                <span>Multi-Tenant Architecture</span>
              </div>
              <div className="feature-item">
                <div className="feature-icon">✓</div>
                <span>Multi-Channel Sales Support</span>
              </div>
              <div className="feature-item">
                <div className="feature-icon">✓</div>
                <span>Real-Time Analytics</span>
              </div>
              <div className="feature-item">
                <div className="feature-icon">✓</div>
                <span>Secure Data Isolation</span>
              </div>
              <div className="feature-item">
                <div className="feature-icon">✓</div>
                <span>Offline POS Support</span>
              </div>
            </div>
          </div>

          {/* Right Side - Login Form */}
          <div className="homepage-right fade-in">
            <form className="login-form" onSubmit={handleSubmit}>
              <div className="login-header">
                <h2 className="login-title">Welcome Back</h2>
                <p className="login-subtitle">Sign in to your account</p>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="tenantId">
                  Tenant ID (Optional)
                </label>
                <input
                  type="text"
                  id="tenantId"
                  name="tenantId"
                  className={`form-input ${errors.tenantId ? 'error' : ''}`}
                  placeholder="Enter your tenant ID"
                  value={formData.tenantId}
                  onChange={handleInputChange}
                  disabled={isLoading}
                />
                {errors.tenantId && <div className="error">{errors.tenantId}</div>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="email">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className={`form-input ${errors.email ? 'error' : ''}`}
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleInputChange}
                  disabled={isLoading}
                />
                {errors.email && <div className="error">{errors.email}</div>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="password">
                  Password
                </label>
                <div className="password-input-container">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    className={`form-input ${errors.password ? 'error' : ''}`}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleInputChange}
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                  >
                    {showPassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
                {errors.password && <div className="error">{errors.password}</div>}
              </div>

              <button 
                type="submit" 
                className={`btn btn-primary ${isLoading ? 'loading' : ''}`}
                disabled={isLoading}
              >
                {isLoading ? 'Signing In...' : 'Sign In'}
              </button>

              <div className="form-footer">
                <p className="form-footer-text">
                  Don't have an account? <a href="#" className="form-link">Contact your administrator</a>
                </p>
                <p className="form-footer-text mt-2">
                  <a href="#" className="form-link">Forgot your password?</a>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Homepage;
