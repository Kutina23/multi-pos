import { Router } from 'express';
import { query } from 'express-validator';
import {
  getSalesReport,
  getInventoryReport,
  getCustomerReport,
  getStaffPerformanceReport,
  getFinancialReport
} from '../controllers/reportController';
import { protect, restrictTo } from '../middleware/auth';

const router = Router();

// All report routes require authentication
router.use(protect);

// GET /api/reports/sales - Get sales report
router.get('/sales', [
  query('startDate').optional().isISO8601().withMessage('Start date must be a valid date'),
  query('endDate').optional().isISO8601().withMessage('End date must be a valid date'),
  query('storeId').optional().isUUID().withMessage('Store ID must be a valid UUID'),
  query('type').optional().isIn(['in_store', 'online', 'phone', 'delivery', 'pickup']).withMessage('Invalid order type')
], getSalesReport);

// GET /api/reports/inventory - Get inventory report
router.get('/inventory', [
  query('storeId').optional().isUUID().withMessage('Store ID must be a valid UUID'),
  query('category').optional().notEmpty().withMessage('Category cannot be empty')
], getInventoryReport);

// GET /api/reports/customers - Get customer report
router.get('/customers', [
  query('startDate').optional().isISO8601().withMessage('Start date must be a valid date'),
  query('endDate').optional().isISO8601().withMessage('End date must be a valid date')
], getCustomerReport);

// GET /api/reports/staff-performance - Get staff performance report
router.get('/staff-performance', [
  restrictTo('super_admin', 'admin', 'manager'),
  query('startDate').optional().isISO8601().withMessage('Start date must be a valid date'),
  query('endDate').optional().isISO8601().withMessage('End date must be a valid date'),
  query('storeId').optional().isUUID().withMessage('Store ID must be a valid UUID')
], getStaffPerformanceReport);

// GET /api/reports/financial - Get financial report
router.get('/financial', [
  restrictTo('super_admin', 'admin', 'manager', 'accountant'),
  query('startDate').optional().isISO8601().withMessage('Start date must be a valid date'),
  query('endDate').optional().isISO8601().withMessage('End date must be a valid date'),
  query('storeId').optional().isUUID().withMessage('Store ID must be a valid UUID')
], getFinancialReport);

export default router;
