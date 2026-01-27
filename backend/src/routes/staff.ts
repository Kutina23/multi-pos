import { Router } from 'express';
import { body } from 'express-validator';
import {
  getAllStaff,
  getStaffById,
  createStaff,
  updateStaff,
  deleteStaff,
  toggleStaffStatus,
  getStaffPermissions
} from '../controllers/staffController';
import { protect, restrictTo } from '../middleware/auth';

const router = Router();

// All staff routes require authentication
router.use(protect);

// GET /api/staff - Get all staff (filtered by user permissions)
router.get('/', getAllStaff);

// GET /api/staff/:id - Get staff member by ID
router.get('/:id', getStaffById);

// GET /api/staff/:id/permissions - Get staff member permissions
router.get('/:id/permissions', [
  restrictTo('super_admin', 'admin', 'manager')
], getStaffPermissions);

// POST /api/staff - Create new staff member (requires staff management permission)
router.post('/', [
  restrictTo('super_admin', 'admin', 'manager'),
  body('name').notEmpty().withMessage('Staff name is required'),
  body('email').isEmail().withMessage('Email must be valid'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('role').isIn(['super_admin', 'admin', 'manager', 'cashier', 'accountant', 'user']).withMessage('Invalid role'),
  body('storeId').optional().isUUID().withMessage('Store ID must be a valid UUID'),
  body('tenantId').optional().isUUID().withMessage('Tenant ID must be a valid UUID')
], createStaff);

// PUT /api/staff/:id - Update staff member (requires staff management permission)
router.put('/:id', [
  restrictTo('super_admin', 'admin', 'manager'),
  body('name').optional().notEmpty().withMessage('Staff name cannot be empty'),
  body('email').optional().isEmail().withMessage('Email must be valid'),
  body('role').optional().isIn(['super_admin', 'admin', 'manager', 'cashier', 'accountant', 'user']).withMessage('Invalid role'),
  body('storeId').optional().isUUID().withMessage('Store ID must be a valid UUID')
], updateStaff);

// DELETE /api/staff/:id - Delete staff member (requires staff management permission)
router.delete('/:id', [
  restrictTo('super_admin', 'admin', 'manager')
], deleteStaff);

// PATCH /api/staff/:id/toggle-status - Toggle staff member status
router.patch('/:id/toggle-status', [
  restrictTo('super_admin', 'admin', 'manager')
], toggleStaffStatus);

export default router;
