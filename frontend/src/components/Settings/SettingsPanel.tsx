import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';

interface StoreSettings {
  storeName: string;
  storeEmail: string;
  storePhone: string;
  address: string;
  currency: string;
  taxRate: number;
  businessHours: {
    monday: string;
    tuesday: string;
    wednesday: string;
    thursday: string;
    friday: string;
    saturday: string;
    sunday: string;
  };
}

interface SystemSettings {
  timezone: string;
  dateFormat: string;
  language: string;
  emailNotifications: boolean;
  smsNotifications: boolean;
  lowStockAlert: boolean;
  backupFrequency: 'daily' | 'weekly' | 'monthly';
  dataRetention: number;
}

interface PaymentSettings {
  enableCreditCard: boolean;
  enableCash: boolean;
  enableMobilePayment: boolean;
  enableBankTransfer: boolean;
  creditCardFee: number;
  mobilePaymentFee: number;
}

const SettingsPanel: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'store' | 'system' | 'payment' | 'security'>('store');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [storeSettings, setStoreSettings] = useState<StoreSettings>({
    storeName: '',
    storeEmail: '',
    storePhone: '',
    address: '',
    currency: 'USD',
    taxRate: 0,
    businessHours: {
      monday: '9:00 AM - 6:00 PM',
      tuesday: '9:00 AM - 6:00 PM',
      wednesday: '9:00 AM - 6:00 PM',
      thursday: '9:00 AM - 6:00 PM',
      friday: '9:00 AM - 6:00 PM',
      saturday: '10:00 AM - 4:00 PM',
      sunday: 'Closed'
    }
  });

  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    timezone: 'UTC',
    dateFormat: 'MM/DD/YYYY',
    language: 'en',
    emailNotifications: true,
    smsNotifications: false,
    lowStockAlert: true,
    backupFrequency: 'daily',
    dataRetention: 365
  });

  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>({
    enableCreditCard: true,
    enableCash: true,
    enableMobilePayment: false,
    enableBankTransfer: false,
    creditCardFee: 2.9,
    mobilePaymentFee: 3.0
  });

  useEffect(() => {
    // Mock data - replace with API call
    const mockStoreSettings: StoreSettings = {
      storeName: 'Multi-POS Store',
      storeEmail: 'store@multipos.com',
      storePhone: '+1-555-0123',
      address: '123 Main St, City, State 12345',
      currency: 'USD',
      taxRate: 8.5,
      businessHours: {
        monday: '9:00 AM - 6:00 PM',
        tuesday: '9:00 AM - 6:00 PM',
        wednesday: '9:00 AM - 6:00 PM',
        thursday: '9:00 AM - 6:00 PM',
        friday: '9:00 AM - 6:00 PM',
        saturday: '10:00 AM - 4:00 PM',
        sunday: 'Closed'
      }
    };

    setTimeout(() => {
      setStoreSettings(mockStoreSettings);
      setLoading(false);
    }, 1000);
  }, []);

  const handleSaveSettings = async () => {
    setSaving(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setSaving(false);
    // Show success message
    alert('Settings saved successfully!');
  };

  if (loading) {
    return <div className="loading">Loading settings...</div>;
  }

  return (
    <div className="settings-panel">
      <div className="page-header">
        <h1>Settings</h1>
        <p>Configure your store and system preferences</p>
      </div>

      <div className="settings-tabs">
        <button 
          className={`tab ${activeTab === 'store' ? 'active' : ''}`}
          onClick={() => setActiveTab('store')}
        >
          Store Settings
        </button>
        <button 
          className={`tab ${activeTab === 'system' ? 'active' : ''}`}
          onClick={() => setActiveTab('system')}
        >
          System Settings
        </button>
        <button 
          className={`tab ${activeTab === 'payment' ? 'active' : ''}`}
          onClick={() => setActiveTab('payment')}
        >
          Payment Settings
        </button>
        <button 
          className={`tab ${activeTab === 'security' ? 'active' : ''}`}
          onClick={() => setActiveTab('security')}
        >
          Security
        </button>
      </div>

      <div className="settings-content">
        {activeTab === 'store' && (
          <div className="settings-section">
            <h2>Store Information</h2>
            <div className="form-grid">
              <div className="form-group">
                <label>Store Name</label>
                <input
                  type="text"
                  value={storeSettings.storeName}
                  onChange={(e) => setStoreSettings(prev => ({ ...prev, storeName: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label>Store Email</label>
                <input
                  type="email"
                  value={storeSettings.storeEmail}
                  onChange={(e) => setStoreSettings(prev => ({ ...prev, storeEmail: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label>Store Phone</label>
                <input
                  type="tel"
                  value={storeSettings.storePhone}
                  onChange={(e) => setStoreSettings(prev => ({ ...prev, storePhone: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label>Address</label>
                <input
                  type="text"
                  value={storeSettings.address}
                  onChange={(e) => setStoreSettings(prev => ({ ...prev, address: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label>Currency</label>
                <select
                  value={storeSettings.currency}
                  onChange={(e) => setStoreSettings(prev => ({ ...prev, currency: e.target.value }))}
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="JPY">JPY (¥)</option>
                  <option value="GHS">GHS (₵)</option>
                </select>
              </div>
              <div className="form-group">
                <label>Tax Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={storeSettings.taxRate}
                  onChange={(e) => setStoreSettings(prev => ({ ...prev, taxRate: parseFloat(e.target.value) }))}
                />
              </div>
            </div>

            <h3>Business Hours</h3>
            <div className="business-hours">
              {Object.entries(storeSettings.businessHours).map(([day, hours]) => (
                <div key={day} className="hours-row">
                  <label>{day.charAt(0).toUpperCase() + day.slice(1)}</label>
                  <input
                    type="text"
                    value={hours}
                    onChange={(e) => setStoreSettings(prev => ({
                      ...prev,
                      businessHours: {
                        ...prev.businessHours,
                        [day]: e.target.value
                      }
                    }))}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'system' && (
          <div className="settings-section">
            <h2>System Configuration</h2>
            <div className="form-grid">
              <div className="form-group">
                <label>Timezone</label>
                <select
                  value={systemSettings.timezone}
                  onChange={(e) => setSystemSettings(prev => ({ ...prev, timezone: e.target.value }))}
                >
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">Eastern Time</option>
                  <option value="America/Chicago">Central Time</option>
                  <option value="America/Denver">Mountain Time</option>
                  <option value="America/Los_Angeles">Pacific Time</option>
                </select>
              </div>
              <div className="form-group">
                <label>Date Format</label>
                <select
                  value={systemSettings.dateFormat}
                  onChange={(e) => setSystemSettings(prev => ({ ...prev, dateFormat: e.target.value }))}
                >
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>
              <div className="form-group">
                <label>Language</label>
                <select
                  value={systemSettings.language}
                  onChange={(e) => setSystemSettings(prev => ({ ...prev, language: e.target.value }))}
                >
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                  <option value="de">German</option>
                </select>
              </div>
              <div className="form-group">
                <label>Backup Frequency</label>
                <select
                  value={systemSettings.backupFrequency}
                  onChange={(e) => setSystemSettings(prev => ({ ...prev, backupFrequency: e.target.value as 'daily' | 'weekly' | 'monthly' }))}
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
              <div className="form-group">
                <label>Data Retention (days)</label>
                <input
                  type="number"
                  value={systemSettings.dataRetention}
                  onChange={(e) => setSystemSettings(prev => ({ ...prev, dataRetention: parseInt(e.target.value) }))}
                />
              </div>
            </div>

            <h3>Notifications</h3>
            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={systemSettings.emailNotifications}
                  onChange={(e) => setSystemSettings(prev => ({ ...prev, emailNotifications: e.target.checked }))}
                />
                Email Notifications
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={systemSettings.smsNotifications}
                  onChange={(e) => setSystemSettings(prev => ({ ...prev, smsNotifications: e.target.checked }))}
                />
                SMS Notifications
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={systemSettings.lowStockAlert}
                  onChange={(e) => setSystemSettings(prev => ({ ...prev, lowStockAlert: e.target.checked }))}
                />
                Low Stock Alerts
              </label>
            </div>
          </div>
        )}

        {activeTab === 'payment' && (
          <div className="settings-section">
            <h2>Payment Methods</h2>
            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={paymentSettings.enableCreditCard}
                  onChange={(e) => setPaymentSettings(prev => ({ ...prev, enableCreditCard: e.target.checked }))}
                />
                Credit Card Payments
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={paymentSettings.enableCash}
                  onChange={(e) => setPaymentSettings(prev => ({ ...prev, enableCash: e.target.checked }))}
                />
                Cash Payments
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={paymentSettings.enableMobilePayment}
                  onChange={(e) => setPaymentSettings(prev => ({ ...prev, enableMobilePayment: e.target.checked }))}
                />
                Mobile Payments
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={paymentSettings.enableBankTransfer}
                  onChange={(e) => setPaymentSettings(prev => ({ ...prev, enableBankTransfer: e.target.checked }))}
                />
                Bank Transfer
              </label>
            </div>

            <h3>Processing Fees</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Credit Card Fee (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={paymentSettings.creditCardFee}
                  onChange={(e) => setPaymentSettings(prev => ({ ...prev, creditCardFee: parseFloat(e.target.value) }))}
                />
              </div>
              <div className="form-group">
                <label>Mobile Payment Fee (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={paymentSettings.mobilePaymentFee}
                  onChange={(e) => setPaymentSettings(prev => ({ ...prev, mobilePaymentFee: parseFloat(e.target.value) }))}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="settings-section">
            <h2>Security Settings</h2>
            <div className="security-info">
              <div className="info-card">
                <h3>Password Requirements</h3>
                <ul>
                  <li>Minimum 8 characters</li>
                  <li>At least one uppercase letter</li>
                  <li>At least one lowercase letter</li>
                  <li>At least one number</li>
                  <li>At least one special character</li>
                </ul>
              </div>
              <div className="info-card">
                <h3>Session Management</h3>
                <p>Current session expires in: 24 hours</p>
                <button className="btn-logout-all">Logout from all devices</button>
              </div>
              <div className="info-card">
                <h3>Two-Factor Authentication</h3>
                <p>Status: Not enabled</p>
                <button className="btn-enable-2fa">Enable 2FA</button>
              </div>
            </div>
          </div>
        )}

        <div className="settings-actions">
          <button 
            onClick={handleSaveSettings}
            disabled={saving}
            className="btn-save"
          >
            {saving ? 'Saving...' : '💾 Save Settings'}
          </button>
          <button 
            onClick={() => window.location.reload()}
            className="btn-reset"
          >
            🔄 Reset Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;
