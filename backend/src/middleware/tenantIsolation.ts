import { Request, Response, NextFunction } from 'express';
import { getTenantConnection } from '../config/database';
import { TenantUser } from '../entities/TenantUser';
import { User, UserRole } from '../entities/User';

/**
 * Middleware to identify tenant from subdomain or header
 */
export const identifyTenant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Get tenant identifier from subdomain, header, or JWT token
    let tenantId: string | undefined;

    // Try to get from subdomain (for web requests)
    const host = req.get('host');
    if (host) {
      const subdomain = host.split('.')[0];
      if (subdomain && subdomain !== 'www' && subdomain !== 'api') {
        // In a real implementation, you would query the main database to get tenant ID from subdomain
        // For now, we'll assume the subdomain matches the tenant ID
        tenantId = subdomain;
      }
    }

    // Try to get from header (for API requests)
    if (!tenantId) {
      tenantId = req.get('X-Tenant-ID');
    }

    // Try to get from JWT token (if already authenticated)
    if (!tenantId && req.user?.tenantId) {
      tenantId = req.user.tenantId;
    }

    if (!tenantId) {
      // If no tenant identified, this might be a super admin request to main system
      if (req.user && (req.user as any).role === 'super_admin') {
        return next(); // Allow super admin to access main system
      }
      
      return res.status(400).json({
        status: 'error',
        message: 'Tenant identifier required'
      });
    }

    // Verify tenant exists and is active in main database
    const tenantRepository = (await import('../config/database')).AppDataSource.getRepository((await import('../entities/Tenant')).Tenant);
    const tenant = await tenantRepository.findOne({ 
      where: { id: tenantId },
      select: ['id', 'subdomain', 'isActive', 'name']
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

    // Get tenant connection
    const tenantDataSource = await getTenantConnection(tenantId);
    
    req.tenant = {
      id: tenant.id,
      subdomain: tenant.subdomain,
      dataSource: tenantDataSource
    };

    next();
  } catch (error) {
    console.error('Tenant identification error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Tenant identification failed'
    });
  }
};

/**
 * Middleware to load tenant user from tenant database
 */
export const loadTenantUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.tenant) {
      return res.status(400).json({
        status: 'error',
        message: 'Tenant not identified'
      });
    }

    if (!req.user?.email) {
      return res.status(401).json({
        status: 'error',
        message: 'User not authenticated'
      });
    }

    // Find user in tenant database
    const tenantUserRepository = req.tenant.dataSource.getRepository(TenantUser);
    const tenantUser = await tenantUserRepository.findOne({
      where: { email: req.user.email }
    });

    if (!tenantUser) {
      return res.status(403).json({
        status: 'error',
        message: 'User not found in tenant'
      });
    }

    if (!tenantUser.isActive) {
      return res.status(403).json({
        status: 'error',
        message: 'User account is inactive'
      });
    }

    // Additional security: Ensure user cannot access another tenant
    // This prevents cross-tenant access even if somehow authenticated with wrong tenant
    if (req.user.tenantId && req.user.tenantId !== req.tenant.id) {
      return res.status(403).json({
        status: 'error',
        message: 'Cross-tenant access denied'
      });
    }

    req.tenantUser = tenantUser;
    next();
  } catch (error) {
    console.error('Load tenant user error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to load tenant user'
    });
  }
};

/**
 * Middleware to ensure tenant isolation
 */
export const ensureTenantIsolation = (req: Request, res: Response, next: NextFunction) => {
  try {
    // Super admins can bypass tenant isolation for system management
    if (req.user && (req.user as any).role === 'super_admin' && !req.tenant) {
      return next(); // Super admin accessing main system
    }

    // All other requests must have tenant context
    if (!req.tenant) {
      return res.status(403).json({
        status: 'error',
        message: 'Tenant context required'
      });
    }

    // Ensure tenant user exists for tenant requests
    if (!req.tenantUser && req.user && (req.user as any).role !== 'super_admin') {
      return res.status(403).json({
        status: 'error',
        message: 'Tenant user context required'
      });
    }

    next();
  } catch (error) {
    console.error('Tenant isolation error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Tenant isolation failed'
    });
  }
};

/**
 * Cleanup tenant connection after request
 */
export const cleanupTenantConnection = (req: Request, res: Response, next: NextFunction) => {
  res.on('finish', async () => {
    if (req.tenant?.dataSource) {
      try {
        await req.tenant.dataSource.destroy();
      } catch (error) {
        console.error('Error closing tenant connection:', error);
      }
    }
  });
  next();
};
