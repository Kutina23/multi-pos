import React, { createContext, useContext, useState, ReactNode } from 'react';

export type UserRole = 'super_admin' | 'tenant_admin' | 'staff' | 'tech_support';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  tenantId?: string;
  permissions: string[];
  storeId?: string;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, tenantId?: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  hasPermission: (permission: string) => boolean;
  canAccessModule: (module: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Role-based permissions
const ROLE_PERMISSIONS = {
  super_admin: [
    'manage_tenants',
    'manage_users',
    'manage_stores',
    'manage_products',
    'manage_customers',
    'manage_suppliers',
    'manage_sales',
    'manage_returns',
    'manage_refunds',
    'manage_reports',
    'technical_support',
    'system_settings'
  ],
  tenant_admin: [
    'manage_users',
    'manage_stores',
    'manage_products',
    'manage_customers',
    'manage_suppliers',
    'manage_sales',
    'manage_returns',
    'manage_refunds',
    'manage_reports',
    'store_settings'
  ],
  staff: [
    'manage_products',
    'manage_customers',
    'manage_sales',
    'manage_returns',
    'view_reports'
  ],
  tech_support: [
    'technical_support',
    'system_diagnostics',
    'view_logs',
    'manage_tickets'
  ]
};

// Module access by role
const MODULE_ACCESS = {
  super_admin: ['dashboard', 'pos', 'products', 'customers', 'tenants', 'users', 'stores', 'suppliers', 'reports', 'settings', 'tech_support'],
  tenant_admin: ['dashboard', 'pos', 'products', 'customers', 'users', 'stores', 'suppliers', 'sales', 'returns', 'reports', 'tech_support', 'settings', 'system_logs', 'system_maintenance', 'api_keys', 'database_backup'],
  staff: ['dashboard', 'pos', 'products', 'customers', 'reports'],
  tech_support: ['dashboard', 'tech_support', 'reports']
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const login = async (email: string, password: string, tenantId?: string): Promise<boolean> => {
    try {
      // Simulate API call - in real app, this would be an actual API request
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock authentication logic based on email
      let role: UserRole;
      let mockUser: User;
      
      if (email.includes('admin') && email.includes('super')) {
        role = 'super_admin';
        mockUser = {
          id: '1',
          name: 'Super Admin',
          email,
          role,
          permissions: ROLE_PERMISSIONS[role],
        };
      } else if (email.includes('admin')) {
        role = 'tenant_admin';
        mockUser = {
          id: '2',
          name: 'Tenant Admin',
          email,
          role,
          tenantId: tenantId || 'tenant-1',
          permissions: ROLE_PERMISSIONS[role],
        };
      } else if (email.includes('tech') || email.includes('support')) {
        role = 'tech_support';
        mockUser = {
          id: '4',
          name: 'Tech Support',
          email,
          role,
          permissions: ROLE_PERMISSIONS[role],
        };
      } else {
        role = 'staff';
        mockUser = {
          id: '3',
          name: 'Staff Member',
          email,
          role,
          tenantId: tenantId || 'tenant-1',
          permissions: ROLE_PERMISSIONS[role],
          storeId: 'store-1'
        };
      }
      
      setUser(mockUser);
      setIsAuthenticated(true);
      return true;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
  };

  const hasPermission = (permission: string): boolean => {
    if (!user) return false;
    return user.permissions.includes(permission);
  };

  const canAccessModule = (module: string): boolean => {
    if (!user) return false;
    return MODULE_ACCESS[user.role]?.includes(module) || false;
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      logout,
      isAuthenticated,
      hasPermission,
      canAccessModule
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
