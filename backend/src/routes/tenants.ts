import { Router } from 'express';
import { body } from 'express-validator';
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
import { protect, restrictTo } from '../middleware/auth';

const router = Router();

// All tenant routes require authentication and admin privileges
router.use(protect);
router.use(restrictTo('super_admin', 'admin'));

// GET /api/tenants - Get all tenants
router.get('/', getAllTenants);

// GET /api/tenants/:id - Get tenant by ID
router.get('/:id', getTenantById);

// GET /api/tenants/:id/stats - Get tenant statistics
router.get('/:id/stats', getTenantStats);

// POST /api/tenants - Create new tenant
router.post('/', [
  body('name').notEmpty().withMessage('Tenant name is required'),
  body('subdomain').notEmpty().withMessage('Subdomain is required'),
  body('subdomain').matches(/^[a-z0-9-]+$/).withMessage('Subdomain can only contain lowercase letters, numbers, and hyphens'),
  body('industry').optional().notEmpty().withMessage('Industry cannot be empty'),
  body('size').optional().isIn(['small', 'medium', 'large', 'enterprise']).withMessage('Invalid size'),
  body('plan').optional().isIn(['basic', 'professional', 'enterprise', 'custom']).withMessage('Invalid plan'),
  body('maxUsers').optional().isInt({ min: 1 }).withMessage('Max users must be at least 1'),
  body('maxProducts').optional().isInt({ min: 1 }).withMessage('Max products must be at least 1'),
  body('maxStores').optional().isInt({ min: 1 }).withMessage('Max stores must be at least 1'),
  body('storageLimit').optional().isInt({ min: 1 }).withMessage('Storage limit must be at least 1'),
  body('contactPerson.name').notEmpty().withMessage('Contact person name is required'),
  body('contactPerson.email').isEmail().withMessage('Contact person email must be valid'),
  body('contactPerson.phone').notEmpty().withMessage('Contact person phone is required'),
  body('address.street').notEmpty().withMessage('Street address is required'),
  body('address.city').notEmpty().withMessage('City is required'),
  body('address.state').notEmpty().withMessage('State is required'),
  body('address.country').notEmpty().withMessage('Country is required'),
  body('address.zipCode').notEmpty().withMessage('ZIP code is required')
], createTenant);

// PUT /api/tenants/:id - Update tenant
router.put('/:id', [
  body('name').optional().notEmpty().withMessage('Tenant name cannot be empty'),
  body('subdomain').optional().notEmpty().withMessage('Subdomain cannot be empty'),
  body('subdomain').optional().matches(/^[a-z0-9-]+$/).withMessage('Subdomain can only contain lowercase letters, numbers, and hyphens'),
  body('industry').optional().notEmpty().withMessage('Industry cannot be empty'),
  body('size').optional().isIn(['small', 'medium', 'large', 'enterprise']).withMessage('Invalid size'),
  body('plan').optional().isIn(['basic', 'professional', 'enterprise', 'custom']).withMessage('Invalid plan')
], updateTenant);

// DELETE /api/tenants/:id - Delete tenant
router.delete('/:id', deleteTenant);

// PATCH /api/tenants/:id/suspend - Suspend tenant
router.patch('/:id/suspend', suspendTenant);

// PATCH /api/tenants/:id/activate - Activate tenant
router.patch('/:id/activate', activateTenant);

export default router;
