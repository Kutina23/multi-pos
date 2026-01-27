import { Router } from 'express';
import { body } from 'express-validator';
import {
  getAllStores,
  getStoreById,
  createStore,
  updateStore,
  deleteStore,
  getStoreStats
} from '../controllers/storeController';
import { protect, restrictTo } from '../middleware/auth';

const router = Router();

// All store routes require authentication
router.use(protect);

// GET /api/stores - Get all stores (filtered by user permissions)
router.get('/', getAllStores);

// GET /api/stores/:id - Get store by ID
router.get('/:id', getStoreById);

// GET /api/stores/:id/stats - Get store statistics
router.get('/:id/stats', getStoreStats);

// POST /api/stores - Create new store (requires store management permission)
router.post('/', [
  restrictTo('super_admin', 'tenant_admin'),
  body('name').notEmpty().withMessage('Store name is required'),
  body('type').isIn(['physical', 'online', 'hybrid']).withMessage('Invalid store type'),
  body('address.street').notEmpty().withMessage('Street address is required'),
  body('address.city').notEmpty().withMessage('City is required'),
  body('address.state').notEmpty().withMessage('State is required'),
  body('address.country').notEmpty().withMessage('Country is required'),
  body('address.zipCode').notEmpty().withMessage('ZIP code is required'),
  body('contact.phone').notEmpty().withMessage('Phone number is required'),
  body('contact.email').isEmail().withMessage('Contact email must be valid'),
  body('manager').notEmpty().withMessage('Manager name is required'),
  body('currency').optional().isLength({ min: 3, max: 3 }).withMessage('Currency must be 3 characters'),
  body('timezone').optional().notEmpty().withMessage('Timezone cannot be empty'),
  body('settings.enableOnlineOrders').optional().isBoolean().withMessage('Must be a boolean'),
  body('settings.enableDelivery').optional().isBoolean().withMessage('Must be a boolean'),
  body('settings.enablePickup').optional().isBoolean().withMessage('Must be a boolean'),
  body('settings.taxRate').optional().isFloat({ min: 0, max: 100 }).withMessage('Tax rate must be between 0 and 100'),
  body('settings.deliveryFee').optional().isFloat({ min: 0 }).withMessage('Delivery fee must be non-negative')
], createStore);

// PUT /api/stores/:id - Update store (requires store management permission)
router.put('/:id', [
  restrictTo('super_admin', 'tenant_admin'),
  body('name').optional().notEmpty().withMessage('Store name cannot be empty'),
  body('type').optional().isIn(['physical', 'online', 'hybrid']).withMessage('Invalid store type'),
  body('address.street').optional().notEmpty().withMessage('Street address cannot be empty'),
  body('address.city').optional().notEmpty().withMessage('City cannot be empty'),
  body('address.state').optional().notEmpty().withMessage('State cannot be empty'),
  body('address.country').optional().notEmpty().withMessage('Country cannot be empty'),
  body('address.zipCode').optional().notEmpty().withMessage('ZIP code cannot be empty'),
  body('contact.phone').optional().notEmpty().withMessage('Phone number cannot be empty'),
  body('contact.email').optional().isEmail().withMessage('Contact email must be valid'),
  body('manager').optional().notEmpty().withMessage('Manager name cannot be empty'),
  body('currency').optional().isLength({ min: 3, max: 3 }).withMessage('Currency must be 3 characters'),
  body('timezone').optional().notEmpty().withMessage('Timezone cannot be empty'),
  body('settings.enableOnlineOrders').optional().isBoolean().withMessage('Must be a boolean'),
  body('settings.enableDelivery').optional().isBoolean().withMessage('Must be a boolean'),
  body('settings.enablePickup').optional().isBoolean().withMessage('Must be a boolean'),
  body('settings.taxRate').optional().isFloat({ min: 0, max: 100 }).withMessage('Tax rate must be between 0 and 100'),
  body('settings.deliveryFee').optional().isFloat({ min: 0 }).withMessage('Delivery fee must be non-negative')
], updateStore);

// DELETE /api/stores/:id - Delete store (requires store management permission)
router.delete('/:id', [
  restrictTo('super_admin', 'tenant_admin')
], deleteStore);

export default router;
