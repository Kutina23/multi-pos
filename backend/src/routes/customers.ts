import { Router } from 'express';
import { body } from 'express-validator';
import {
  getAllCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  updateCustomerLoyalty,
  getTopCustomers,
  searchCustomers
} from '../controllers/customerController';
import { protect, restrictTo } from '../middleware/auth';

const router = Router();

// All customer routes require authentication
router.use(protect);

// GET /api/customers - Get all customers (filtered by user permissions)
router.get('/', getAllCustomers);

// GET /api/customers/search - Search customers
router.get('/search', searchCustomers);

// GET /api/customers/top - Get top customers by spending
router.get('/top', getTopCustomers);

// GET /api/customers/:id - Get customer by ID
router.get('/:id', getCustomerById);

// POST /api/customers - Create new customer (requires customer management permission)
router.post('/', [
  restrictTo('super_admin', 'tenant_admin', 'manager', 'staff'),
  body('name').notEmpty().withMessage('Customer name is required'),
  body('email').optional().isEmail().withMessage('Email must be valid'),
  body('phone').optional().notEmpty().withMessage('Phone cannot be empty'),
  body('address.street').optional().notEmpty().withMessage('Street address cannot be empty'),
  body('address.city').optional().notEmpty().withMessage('City cannot be empty'),
  body('address.state').optional().notEmpty().withMessage('State cannot be empty'),
  body('address.country').optional().notEmpty().withMessage('Country cannot be empty'),
  body('address.zipCode').optional().notEmpty().withMessage('ZIP code cannot be empty'),
  body('preferences.communicationMethod').optional().isIn(['email', 'phone', 'sms']).withMessage('Invalid communication method'),
  body('preferences.marketingConsent').optional().isBoolean().withMessage('Marketing consent must be a boolean')
], createCustomer);

// PUT /api/customers/:id - Update customer (requires customer management permission)
router.put('/:id', [
  restrictTo('super_admin', 'tenant_admin', 'manager', 'staff'),
  body('name').optional().notEmpty().withMessage('Customer name cannot be empty'),
  body('email').optional().isEmail().withMessage('Email must be valid'),
  body('phone').optional().notEmpty().withMessage('Phone cannot be empty'),
  body('address.street').optional().notEmpty().withMessage('Street address cannot be empty'),
  body('address.city').optional().notEmpty().withMessage('City cannot be empty'),
  body('address.state').optional().notEmpty().withMessage('State cannot be empty'),
  body('address.country').optional().notEmpty().withMessage('Country cannot be empty'),
  body('address.zipCode').optional().notEmpty().withMessage('ZIP code cannot be empty'),
  body('preferences.communicationMethod').optional().isIn(['email', 'phone', 'sms']).withMessage('Invalid communication method'),
  body('preferences.marketingConsent').optional().isBoolean().withMessage('Marketing consent must be a boolean')
], updateCustomer);

// PATCH /api/customers/:id/loyalty - Update customer loyalty points
router.patch('/:id/loyalty', [
  restrictTo('super_admin', 'tenant_admin', 'manager'),
  body('points').optional().isInt().withMessage('Points must be an integer'),
  body('tier').optional().isIn(['Bronze', 'Silver', 'Gold', 'Platinum']).withMessage('Invalid tier')
], updateCustomerLoyalty);

// DELETE /api/customers/:id - Delete customer (requires customer management permission)
router.delete('/:id', [
  restrictTo('super_admin', 'tenant_admin', 'manager')
], deleteCustomer);

export default router;
