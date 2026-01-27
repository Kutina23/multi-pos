import { Router } from 'express';
import { body, param } from 'express-validator';
import { 
  getAllTenants, 
  getTenantById, 
  createTenant, 
  updateTenant, 
  deleteTenant, 
  getTenantStats, 
  suspendTenant, 
  activateTenant 
} from '../controllers/tenantController';
import { 
  identifyTenant, 
  loadTenantUser, 
  ensureTenantIsolation, 
  cleanupTenantConnection 
} from '../middleware/tenantIsolation';
import { 
  strictTenantIsolation, 
  validateTenantAccess, 
  preventDataLeakage 
} from '../middleware/strictTenantIsolation';
import { TenantUser } from '../entities/TenantUser';
import { TenantStore } from '../entities/TenantStore';
import { TenantProduct } from '../entities/TenantProduct';
import { TenantOrder } from '../entities/TenantOrder';

const router = Router();

// SUPER ADMIN ROUTES (Main System)
// These routes manage tenants and require super admin access

router.get('/tenants', getAllTenants);

router.get('/tenants/:id', 
  param('id').isUUID().withMessage('Invalid tenant ID'),
  getTenantById
);

router.post('/tenants',
  [
    body('name').notEmpty().withMessage('Tenant name is required'),
    body('subdomain').notEmpty().isAlphanumeric().withMessage('Valid subdomain is required'),
    body('industry').optional().isString(),
    body('size').optional().isString(),
    body('plan').optional().isIn(['basic', 'premium', 'enterprise']),
    body('maxUsers').optional().isInt({ min: 1, max: 1000 }),
    body('maxProducts').optional().isInt({ min: 1, max: 100000 }),
    body('maxStores').optional().isInt({ min: 1, max: 100 }),
    body('storageLimit').optional().isInt({ min: 1, max: 1000 }),
    body('contactPerson').optional().isObject(),
    body('address').optional().isObject(),
    body('settings').optional().isObject()
  ],
  createTenant
);

router.put('/tenants/:id',
  param('id').isUUID().withMessage('Invalid tenant ID'),
  updateTenant
);

router.delete('/tenants/:id',
  param('id').isUUID().withMessage('Invalid tenant ID'),
  deleteTenant
);

router.get('/tenants/:id/stats',
  param('id').isUUID().withMessage('Invalid tenant ID'),
  getTenantStats
);

// TENANT SUSPENSION/ACTIVATION (Super Admin Only)
router.post('/tenants/:id/suspend',
  param('id').isUUID().withMessage('Invalid tenant ID'),
  [
    body('reason').optional().isString().withMessage('Suspension reason must be a string'),
    body('notifyUsers').optional().isBoolean().withMessage('notifyUsers must be boolean')
  ],
  suspendTenant
);

router.post('/tenants/:id/activate',
  param('id').isUUID().withMessage('Invalid tenant ID'),
  [
    body('reason').optional().isString().withMessage('Activation reason must be a string'),
    body('notifyUsers').optional().isBoolean().withMessage('notifyUsers must be boolean')
  ],
  activateTenant
);

// TENANT-SPECIFIC ROUTES
// These routes require tenant context and strict isolation

// Example: Tenant user management
router.get('/tenant/users',
  identifyTenant,
  loadTenantUser,
  strictTenantIsolation,
  validateTenantAccess('admin'), // Only admins can view all users
  preventDataLeakage,
  cleanupTenantConnection,
  async (req, res) => {
    try {
      const tenantUserRepository = req.tenant!.dataSource.getRepository(TenantUser);
      const users = await tenantUserRepository.find({
        select: ['id', 'name', 'email', 'role', 'isActive', 'createdAt', 'lastLogin']
      });
      
      res.json({
        status: 'success',
        data: users
      });
    } catch (error) {
      res.status(500).json({
        status: 'error',
        message: 'Failed to fetch users'
      });
    }
  }
);

// Example: Tenant store management
router.get('/tenant/stores',
  identifyTenant,
  loadTenantUser,
  strictTenantIsolation,
  validateTenantAccess('manager'), // Managers and above can view stores
  preventDataLeakage,
  cleanupTenantConnection,
  async (req, res) => {
    try {
      const tenantStoreRepository = req.tenant!.dataSource.getRepository(TenantStore);
      const stores = await tenantStoreRepository.find({
        relations: ['managerUser']
      });
      
      res.json({
        status: 'success',
        data: stores
      });
    } catch (error) {
      res.status(500).json({
        status: 'error',
        message: 'Failed to fetch stores'
      });
    }
  }
);

// Example: Tenant products (cashier and above)
router.get('/tenant/products',
  identifyTenant,
  loadTenantUser,
  strictTenantIsolation,
  validateTenantAccess('cashier'), // Cashiers and above can view products
  preventDataLeakage,
  cleanupTenantConnection,
  async (req, res) => {
    try {
      const tenantProductRepository = req.tenant!.dataSource.getRepository(TenantProduct);
      const products = await tenantProductRepository.find({
        where: { status: 'active' },
        order: { name: 'ASC' }
      });
      
      res.json({
        status: 'success',
        data: products
      });
    } catch (error) {
      res.status(500).json({
        status: 'error',
        message: 'Failed to fetch products'
      });
    }
  }
);

// Example: Create tenant order (any authenticated user)
router.post('/tenant/orders',
  identifyTenant,
  loadTenantUser,
  strictTenantIsolation,
  preventDataLeakage,
  cleanupTenantConnection,
  async (req, res) => {
    try {
      const tenantOrderRepository = req.tenant!.dataSource.getRepository(TenantOrder);
      const order = tenantOrderRepository.create({
        ...req.body,
        orderNumber: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
      });
      
      await tenantOrderRepository.save(order);
      
      res.status(201).json({
        status: 'success',
        data: order
      });
    } catch (error) {
      res.status(500).json({
        status: 'error',
        message: 'Failed to create order'
      });
    }
  }
);

export default router;
