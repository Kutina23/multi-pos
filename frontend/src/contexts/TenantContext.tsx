import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

export interface Tenant {
  id: string;
  name: string;
  domain?: string;
  logo?: string;
  currency: string;
  timezone: string;
  taxRate: number;
  settings: {
    enableOnlineStore: boolean;
    enableMobilePOS: boolean;
    enableWholesale: boolean;
    lowStockThreshold: number;
    receiptHeader: string;
    receiptFooter: string;
  };
  subscription: {
    plan: 'basic' | 'professional' | 'enterprise';
    status: 'active' | 'suspended' | 'trial';
    expiresAt: string;
    maxUsers: number;
    maxStores: number;
    maxProducts: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
}

export interface Contact {
  phone: string;
  email: string;
  website?: string;
}

export interface StoreSettings {
  enableOnlineOrders: boolean;
  enableDelivery: boolean;
  enablePickup: boolean;
  taxRate: number;
  deliveryFee: number;
}

export interface Store {
  id: string;
  tenantId: string;
  name: string;
  type: 'physical' | 'online' | 'hybrid';
  address: Address;
  contact: Contact;
  status: 'active' | 'inactive' | 'maintenance';
  currency: string;
  timezone: string;
  manager: string;
  staff: number;
  openHours: Record<string, any>;
  settings: StoreSettings;
  managerId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TenantContextType {
  currentTenant: Tenant | null;
  currentStore: Store | null;
  stores: Store[];
  isLoading: boolean;
  error: string | null;
  switchTenant: (tenant: Tenant) => void;
  switchStore: (store: Store) => void;
  updateTenantSettings: (settings: Partial<Tenant['settings']>) => Promise<void>;
  refreshTenantData: () => Promise<void>;
  isTenantActive: () => boolean;
  canAddStore: () => boolean;
  canAddUser: () => boolean;
  canAddProduct: () => boolean;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export const TenantProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentTenant, setCurrentTenant] = useState<Tenant | null>(null);
  const [currentStore, setCurrentStore] = useState<Store | null>(null);
  const [stores, setStores] = useState<Store[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTenantData();
  }, []);

  const loadTenantData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // In a real app, this would fetch from API
      // For now, using mock data
      const mockTenant: Tenant = {
        id: 'tenant-1',
        name: 'Demo Business Inc.',
        domain: 'demo-business',
        currency: 'GHS',
        timezone: 'America/New_York',
        taxRate: 8.5,
        settings: {
          enableOnlineStore: true,
          enableMobilePOS: true,
          enableWholesale: false,
          lowStockThreshold: 10,
          receiptHeader: 'Demo Business Inc.',
          receiptFooter: 'Thank you for your business!'
        },
        subscription: {
          plan: 'professional',
          status: 'active',
          expiresAt: '2024-12-31',
          maxUsers: 50,
          maxStores: 10,
          maxProducts: 5000
        },
        createdAt: '2023-01-01',
        updatedAt: '2024-01-01'
      };

      const mockStores: Store[] = [
        {
          id: 'store-1',
          tenantId: 'tenant-1',
          name: 'Main Store - Downtown',
          type: 'physical',
          address: {
            street: '123 Main St',
            city: 'New York',
            state: 'NY',
            zipCode: '10001',
            country: 'USA'
          },
          contact: {
            phone: '+1-555-0123',
            email: 'downtown@demobusiness.com',
            website: 'https://demobusiness.com/downtown'
          },
          status: 'active',
          currency: 'GHC',
          timezone: 'UTC',
          manager: 'John Doe',
          staff: 5,
          openHours: {
            monday: { open: '09:00', close: '18:00', closed: false },
            tuesday: { open: '09:00', close: '18:00', closed: false },
            wednesday: { open: '09:00', close: '18:00', closed: false },
            thursday: { open: '09:00', close: '18:00', closed: false },
            friday: { open: '09:00', close: '18:00', closed: false },
            saturday: { open: '10:00', close: '16:00', closed: false },
            sunday: { open: '00:00', close: '00:00', closed: true }
          },
          settings: {
            enableOnlineOrders: true,
            enableDelivery: true,
            enablePickup: true,
            taxRate: 8.5,
            deliveryFee: 5.99
          },
          managerId: 'manager-1',
          createdAt: '2023-01-01',
          updatedAt: '2024-01-01'
        },
        {
          id: 'store-2',
          tenantId: 'tenant-1',
          name: 'Online Store',
          type: 'online',
          address: {
            street: '',
            city: '',
            state: '',
            country: '',
            zipCode: ''
          },
          contact: {
            phone: '+1-555-0124',
            email: 'online@demobusiness.com',
            website: 'https://shop.demobusiness.com'
          },
          status: 'active',
          currency: 'GHC',
          timezone: 'UTC',
          manager: 'Jane Smith',
          staff: 3,
          openHours: {
            monday: { open: '00:00', close: '23:59', closed: false },
            tuesday: { open: '00:00', close: '23:59', closed: false },
            wednesday: { open: '00:00', close: '23:59', closed: false },
            thursday: { open: '00:00', close: '23:59', closed: false },
            friday: { open: '00:00', close: '23:59', closed: false },
            saturday: { open: '00:00', close: '23:59', closed: false },
            sunday: { open: '00:00', close: '23:59', closed: false }
          },
          settings: {
            enableOnlineOrders: true,
            enableDelivery: true,
            enablePickup: false,
            taxRate: 8.5,
            deliveryFee: 7.99
          },
          managerId: 'manager-2',
          createdAt: '2023-01-01',
          updatedAt: '2024-01-01'
        }
      ];

      setCurrentTenant(mockTenant);
      setStores(mockStores);
      setCurrentStore(mockStores[0]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tenant data');
    } finally {
      setIsLoading(false);
    }
  };

  const switchTenant = (tenant: Tenant) => {
    setCurrentTenant(tenant);
    setCurrentStore(null);
    setStores([]);
  };

  const switchStore = (store: Store) => {
    setCurrentStore(store);
  };

  const updateTenantSettings = async (settings: Partial<Tenant['settings']>) => {
    if (!currentTenant) return;

    try {
      // In a real app, this would make an API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setCurrentTenant({
        ...currentTenant,
        settings: { ...currentTenant.settings, ...settings },
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update settings');
      throw err;
    }
  };

  const refreshTenantData = async () => {
    await loadTenantData();
  };

  const isTenantActive = () => {
    return currentTenant?.subscription.status === 'active';
  };

  const canAddStore = () => {
    if (!currentTenant) return false;
    return stores.length < currentTenant.subscription.maxStores;
  };

  const canAddUser = () => {
    if (!currentTenant) return false;
    // This would need to be calculated based on actual user count
    return true; // For now, always return true
  };

  const canAddProduct = () => {
    if (!currentTenant) return false;
    // This would need to be calculated based on actual product count
    return true; // For now, always return true
  };

  return (
    <TenantContext.Provider value={{
      currentTenant,
      currentStore,
      stores,
      isLoading,
      error,
      switchTenant,
      switchStore,
      updateTenantSettings,
      refreshTenantData,
      isTenantActive,
      canAddStore,
      canAddUser,
      canAddProduct
    }}>
      {children}
    </TenantContext.Provider>
  );
};

export const useTenant = (): TenantContextType => {
  const context = useContext(TenantContext);
  if (context === undefined) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return context;
};
