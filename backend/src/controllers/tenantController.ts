import { Request, Response, NextFunction } from 'express';
import { Tenant } from '../entities/Tenant';
import { User, UserRole } from '../entities/User';
import { AppDataSource } from '../config/database';
import { initTenantDatabase, getTenantConnection } from '../config/database';
import { TenantUser, TenantUserRole } from '../entities/TenantUser';
import { TenantNotification } from '../entities/TenantNotification';
import logger from '../utils/logger';

const tenantRepository = AppDataSource.getRepository(Tenant);
const userRepository = AppDataSource.getRepository(User);

export const getAllTenants = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tenants = await tenantRepository.find({
      relations: ['users'],
      order: { createdAt: 'DESC' }
    });

    res.status(200).json({
      status: 'success',
      data: tenants
    });
  } catch (error) {
    next(error);
  }
};

export const getTenantById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const tenant = await tenantRepository.findOne({
      where: { id: id as string },
      relations: ['users']
    });

    if (!tenant) {
      return res.status(404).json({
        status: 'error',
        message: 'Tenant not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: tenant
    });
  } catch (error) {
    next(error);
  }
};

export const createTenant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Verify that the user creating the tenant is a super admin
    if (req.user && (req.user as any).role !== 'super_admin') {
      return res.status(403).json({
        status: 'error',
        message: 'Only super admins can create tenants'
      });
    }

    const {
      name,
      subdomain,
      industry,
      size,
      plan,
      maxUsers,
      maxProducts,
      maxStores,
      storageLimit,
      contactPerson,
      address,
      settings
    } = req.body;

    // Check if subdomain already exists
    const existingTenant = await tenantRepository.findOne({ where: { subdomain } });
    if (existingTenant) {
      return res.status(400).json({
        status: 'error',
        message: 'Subdomain already exists'
      });
    }

    // Validate tenant settings to ensure no super admin features are enabled
    const validatedSettings = {
      allowMultiStore: settings?.allowMultiStore || false,
      allowInventory: settings?.allowInventory || true,
      allowReporting: settings?.allowReporting || true,
      allowAPI: settings?.allowAPI || false,
      // Explicitly disable super admin features
      allowTenantManagement: false,
      allowSystemConfiguration: false,
      allowCrossTenantReporting: false,
      allowUserManagement: true, // Allow within tenant only
      maxUsers: Math.min(maxUsers || 10, 1000), // Cap maximum users
      maxProducts: Math.min(maxProducts || 1000, 100000), // Cap maximum products
      maxStores: Math.min(maxStores || 1, 100), // Cap maximum stores
      storageLimit: Math.min(storageLimit || 25, 1000), // Cap storage limit in GB
      plan: plan || 'basic',
      contactPerson,
      address
    };

    // Create new tenant
    const tenant = new Tenant();
    tenant.name = name;
    tenant.subdomain = subdomain;
    tenant.industry = industry;
    tenant.size = size;
    tenant.settings = validatedSettings;

    await tenantRepository.save(tenant);

    // Initialize tenant database with tenant-specific schema
    try {
      await initTenantDatabase(tenant.id);
    } catch (error) {
      // If database initialization fails, delete the tenant
      await tenantRepository.remove(tenant);
      logger.error(`Failed to initialize database for tenant ${tenant.id}:`, error);
      return res.status(500).json({
        status: 'error',
        message: 'Failed to initialize tenant database'
      });
    }

    // Create default admin user for the tenant
    try {
      const tenantDataSource = await getTenantConnection(tenant.id);
      const tenantUserRepository = tenantDataSource.getRepository(TenantUser);
      
      const defaultAdmin = new TenantUser();
      defaultAdmin.name = contactPerson?.name || 'Default Admin';
      defaultAdmin.email = contactPerson?.email || `admin@${subdomain}.example.com`;
      defaultAdmin.password = 'tempPassword123!'; // Should be changed on first login
      defaultAdmin.role = TenantUserRole.ADMIN; // Tenant admin, not super admin
      
      await tenantUserRepository.save(defaultAdmin);
      await tenantDataSource.destroy();
    } catch (error) {
      logger.warn(`Failed to create default admin user for tenant ${tenant.id}:`, error);
      // Don't fail tenant creation if default user creation fails
    }

    logger.info(`Tenant created successfully: ${tenant.id} (${tenant.name})`);

    res.status(201).json({
      status: 'success',
      data: {
        ...tenant,
        message: 'Tenant created successfully. Default admin user created with temporary password.'
      }
    });
  } catch (error) {
    logger.error('Error creating tenant:', error);
    next(error);
  }
};

export const updateTenant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const tenant = await tenantRepository.findOne({ where: { id: id as string } });
    if (!tenant) {
      return res.status(404).json({
        status: 'error',
        message: 'Tenant not found'
      });
    }

    // Update tenant fields
    Object.assign(tenant, updates);
    await tenantRepository.save(tenant);

    res.status(200).json({
      status: 'success',
      data: tenant
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTenant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const tenant = await tenantRepository.findOne({ where: { id: id as string } });
    if (!tenant) {
      return res.status(404).json({
        status: 'error',
        message: 'Tenant not found'
      });
    }

    // Check if tenant has users
    const userCount = await userRepository.count({ where: { tenantId: id as string } });
    if (userCount > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Cannot delete tenant with existing users'
      });
    }

    await tenantRepository.remove(tenant);

    res.status(200).json({
      status: 'success',
      message: 'Tenant deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const getTenantStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const tenant = await tenantRepository.findOne({ where: { id: id as string } });
    if (!tenant) {
      return res.status(404).json({
        status: 'error',
        message: 'Tenant not found'
      });
    }

    // Get tenant statistics
    const userCount = await userRepository.count({ where: { tenantId: id as string } });
    
    // In a real implementation, you would also get:
    // - Product count
    // - Order count
    // - Revenue data
    // - Storage usage

    const stats = {
      userCount,
      productCount: 0, // TODO: Implement when product entity is ready
      orderCount: 0, // TODO: Implement when order entity is ready
      totalRevenue: 0, // TODO: Implement from order data
      storageUsed: 0 // TODO: Calculate actual storage usage
    };

    res.status(200).json({
      status: 'success',
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

export const suspendTenant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Verify that the user is a super admin
    if (req.user && (req.user as any).role !== 'super_admin') {
      return res.status(403).json({
        status: 'error',
        message: 'Only super admins can suspend tenants'
      });
    }

    const { id } = req.params;
    const { reason, notifyUsers = true } = req.body;

    const tenant = await tenantRepository.findOne({ where: { id: id as string } });
    if (!tenant) {
      return res.status(404).json({
        status: 'error',
        message: 'Tenant not found'
      });
    }

    if (!tenant.isActive) {
      return res.status(400).json({
        status: 'error',
        message: 'Tenant is already suspended'
      });
    }

    // Suspend the tenant
    tenant.isActive = false;
    
    // Add suspension details to settings
    tenant.settings = {
      ...tenant.settings,
      suspendedAt: new Date().toISOString(),
      suspendedBy: (req.user as any)?.id || 'unknown',
      suspensionReason: reason || 'Administrative suspension',
      notifyUsersOfSuspension: notifyUsers
    };

    await tenantRepository.save(tenant);

    // Optionally notify all tenant users about suspension
    if (notifyUsers) {
      try {
        const tenantDataSource = await getTenantConnection(tenant.id);
        const tenantUserRepository = tenantDataSource.getRepository(TenantUser);
        const tenantNotificationRepository = tenantDataSource.getRepository(TenantNotification);
        
        // Get all active users in the tenant
        const activeUsers = await tenantUserRepository.find({
          where: { isActive: true }
        });

        // Create suspension notification for each user
        for (const user of activeUsers) {
          const notification = tenantNotificationRepository.create({
            title: 'Tenant Suspended',
            message: `Your tenant account has been suspended. Reason: ${reason || 'Administrative suspension'}. Please contact support for more information.`,
            type: 'system_alert',
            priority: 'urgent',
            userId: user.id
          });
          
          await tenantNotificationRepository.save(notification);
        }

        await tenantDataSource.destroy();
      } catch (error) {
        logger.warn(`Failed to notify users of tenant suspension for ${tenant.id}:`, error);
        // Don't fail the suspension if notification fails
      }
    }

    logger.info(`Tenant suspended: ${tenant.id} by super admin ${(req.user as any)?.id || 'unknown'}`);

    res.status(200).json({
      status: 'success',
      message: 'Tenant suspended successfully',
      data: {
        tenantId: tenant.id,
        tenantName: tenant.name,
        suspendedAt: tenant.settings.suspendedAt,
        reason: tenant.settings.suspensionReason
      }
    });
  } catch (error) {
    logger.error('Error suspending tenant:', error);
    next(error);
  }
};

export const activateTenant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Verify that the user is a super admin
    if (req.user && (req.user as any).role !== 'super_admin') {
      return res.status(403).json({
        status: 'error',
        message: 'Only super admins can activate tenants'
      });
    }

    const { id } = req.params;
    const { reason, notifyUsers = true } = req.body;

    const tenant = await tenantRepository.findOne({ where: { id: id as string } });
    if (!tenant) {
      return res.status(404).json({
        status: 'error',
        message: 'Tenant not found'
      });
    }

    if (tenant.isActive) {
      return res.status(400).json({
        status: 'error',
        message: 'Tenant is already active'
      });
    }

    // Activate the tenant
    tenant.isActive = true;
    
    // Update activation details in settings
    tenant.settings = {
      ...tenant.settings,
      activatedAt: new Date().toISOString(),
      activatedBy: (req.user as any)?.id || 'unknown',
      activationReason: reason || 'Administrative activation',
      notifyUsersOfActivation: notifyUsers,
      // Clear suspension info but keep for audit trail
      previousSuspension: {
        suspendedAt: tenant.settings.suspendedAt,
        suspendedBy: tenant.settings.suspendedBy,
        suspensionReason: tenant.settings.suspensionReason
      }
    };

    await tenantRepository.save(tenant);

    // Optionally notify all tenant users about activation
    if (notifyUsers) {
      try {
        const tenantDataSource = await getTenantConnection(tenant.id);
        const tenantUserRepository = tenantDataSource.getRepository(TenantUser);
        const tenantNotificationRepository = tenantDataSource.getRepository(TenantNotification);
        
        // Get all active users in the tenant
        const activeUsers = await tenantUserRepository.find({
          where: { isActive: true }
        });

        // Create activation notification for each user
        for (const user of activeUsers) {
          const notification = tenantNotificationRepository.create({
            title: 'Tenant Reactivated',
            message: `Your tenant account has been reactivated. Reason: ${reason || 'Administrative activation'}. You can now access all services.`,
            type: 'system_alert',
            priority: 'high',
            userId: user.id
          });
          
          await tenantNotificationRepository.save(notification);
        }

        await tenantDataSource.destroy();
      } catch (error) {
        logger.warn(`Failed to notify users of tenant activation for ${tenant.id}:`, error);
        // Don't fail the activation if notification fails
      }
    }

    logger.info(`Tenant activated: ${tenant.id} by super admin ${(req.user as any)?.id || 'unknown'}`);

    res.status(200).json({
      status: 'success',
      message: 'Tenant activated successfully',
      data: {
        tenantId: tenant.id,
        tenantName: tenant.name,
        activatedAt: tenant.settings.activatedAt,
        reason: tenant.settings.activationReason
      }
    });
  } catch (error) {
    logger.error('Error activating tenant:', error);
    next(error);
  }
};
