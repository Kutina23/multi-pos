import { Request, Response, NextFunction } from 'express';
import { getTenantConnection } from '../config/database';
import AppError from './errorHandler';

export const setTenant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Get tenant ID from request (could be from subdomain, header, JWT, etc.)
    // For now, we'll use a header. In production, you might want to use JWT or subdomain
    const tenantId = req.headers['x-tenant-id'] as string;
    
    if (!tenantId) {
      return next(new AppError('Tenant ID is required', 400));
    }

    // Set tenant ID on the request object
    req.tenantId = tenantId;
    
    // Get tenant-specific database connection
    req.tenantDB = await getTenantConnection(tenantId);
    
    next();
  } catch (error) {
    next(error);
  }
};

// Middleware to check if user has access to the requested tenant
export const checkTenantAccess = (req: Request, res: Response, next: NextFunction) => {
  try {
    // In a real app, you would check if the authenticated user has access to this tenant
    // For now, we'll just check if the tenant ID is present
    if (!req.tenantId) {
      return next(new AppError('Tenant access denied', 403));
    }
    
    // Here you would typically check the user's permissions for this tenant
    // For example: req.user.tenants.includes(req.tenantId)
    
    next();
  } catch (error) {
    next(error);
  }
};
