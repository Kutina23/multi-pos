import { Request, Response, NextFunction } from 'express';
import { getTenantConnection } from '../config/database';
import { TenantUser } from '../entities/TenantUser';
import { User, UserRole } from '../entities/User';

/**
 * Strict middleware to prevent any cross-tenant access
 * This should be applied to all tenant routes
 */
export const strictTenantIsolation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Super admins can bypass tenant isolation for system management only
    if (req.user && (req.user as any).role === 'super_admin' && !req.tenant) {
      return next(); // Super admin accessing main system
    }

    // All tenant requests must have tenant context
    if (!req.tenant) {
      return res.status(403).json({
        status: 'error',
        message: 'Tenant context required'
      });
    }

    // Validate tenant is active
    const tenantRepository = (await import('../config/database')).AppDataSource.getRepository((await import('../entities/Tenant')).Tenant);
    const tenant = await tenantRepository.findOne({ 
      where: { id: req.tenant.id },
      select: ['id', 'isActive']
    });

    if (!tenant) {
      return res.status(404).json({
        status: 'error',
        message: 'Tenant not found'
      });
    }

    if (!tenant.isActive) {
      return res.status(403).json({
        status: 'error',
        message: 'Tenant account is suspended'
      });
    }

    // Ensure user exists in this tenant
    if (!req.tenantUser) {
      return res.status(403).json({
        status: 'error',
        message: 'Tenant user context required'
      });
    }

    // Final security check: User must belong to this tenant
    if (req.user?.tenantId && req.user.tenantId !== req.tenant.id) {
      // Log security violation
      console.error(`SECURITY VIOLATION: User ${req.user.email} attempted cross-tenant access from ${req.user.tenantId} to ${req.tenant.id}`);
      
      return res.status(403).json({
        status: 'error',
        message: 'Cross-tenant access denied'
      });
    }

    // Add tenant context headers for additional security
    res.setHeader('X-Tenant-ID', req.tenant.id);
    res.setHeader('X-Tenant-Name', req.tenant.subdomain);

    next();
  } catch (error) {
    console.error('Strict tenant isolation error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Tenant isolation validation failed'
    });
  }
};

/**
 * Middleware to validate tenant access permissions
 */
export const validateTenantAccess = (requiredRole?: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.tenantUser) {
        return res.status(403).json({
          status: 'error',
          message: 'Tenant user authentication required'
        });
      }

      // Check if user has required role (if specified)
      if (requiredRole) {
        const userRole = req.tenantUser.role;
        const roleHierarchy = {
          'admin': 5,
          'manager': 4,
          'accountant': 3,
          'cashier': 2,
          'user': 1
        };

        const userLevel = roleHierarchy[userRole as keyof typeof roleHierarchy] || 0;
        const requiredLevel = roleHierarchy[requiredRole as keyof typeof roleHierarchy] || 0;

        if (userLevel < requiredLevel) {
          return res.status(403).json({
            status: 'error',
            message: `Insufficient permissions. Required role: ${requiredRole}`
          });
        }
      }

      next();
    } catch (error) {
      console.error('Tenant access validation error:', error);
      res.status(500).json({
        status: 'error',
        message: 'Access validation failed'
      });
    }
  };
};

/**
 * Middleware to prevent data leakage between tenants
 * Validates that all database operations are scoped to the correct tenant
 */
export const preventDataLeakage = (req: Request, res: Response, next: NextFunction) => {
  try {
    // Add tenant context to all queries
    if (req.tenant && req.tenant.dataSource) {
      // This would be used by repositories to ensure all queries are tenant-scoped
      req.tenant.dataSource.query('SET search_path TO ' + req.tenant.id);
    }

    next();
  } catch (error) {
    console.error('Data leakage prevention error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Data security validation failed'
    });
  }
};
