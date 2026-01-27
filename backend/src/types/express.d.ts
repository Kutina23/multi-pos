import { Request } from 'express';
import { TenantUser } from '../entities/TenantUser';
import { User } from '../entities/User';

// Extend Express Request type to include all custom properties
declare global {
  namespace Express {
    interface Request {
      // User authentication
      user?: User;
      
      // Tenant context
      tenant?: {
        id: string;
        subdomain: string;
        dataSource: any;
      };
      
      // Tenant-specific user
      tenantUser?: TenantUser;
      
      // Legacy tenant properties (for backward compatibility)
      tenantId?: string;
      tenantDB?: any;
    }
  }
}

export {};
