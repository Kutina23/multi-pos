import { Router } from 'express';
import { body } from 'express-validator';
import {
  syncOfflineData,
  getOfflineData,
  validateOfflineOrder,
  getOfflineConfig,
  getSyncStatus
} from '../controllers/offlineController';
import { protect } from '../middleware/auth';

const router = Router();

// All offline routes require authentication
router.use(protect);

// POST /api/offline/sync - Sync offline data to server
router.post('/sync', [
  body('orders').isArray().withMessage('Orders must be an array'),
  body('orders.*.orderNumber').notEmpty().withMessage('Order number is required'),
  body('orders.*.items').isArray().withMessage('Order items must be an array'),
  body('lastSyncTime').optional().isISO8601().withMessage('Last sync time must be a valid date')
], syncOfflineData);

// GET /api/offline/data - Get data for offline use
router.get('/data', [
  // query parameters: lastSyncTime, storeId
], getOfflineData);

// POST /api/offline/validate-order - Validate order for offline processing
router.post('/validate-order', [
  body('order').notEmpty().withMessage('Order data is required'),
  body('order.items').isArray().withMessage('Order items must be an array'),
  body('order.items.*.productId').notEmpty().withMessage('Product ID is required for each item'),
  body('order.items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')
], validateOfflineOrder);

// GET /api/offline/config - Get offline configuration
router.get('/config', getOfflineConfig);

// GET /api/offline/sync-status - Get sync status
router.get('/sync-status', [
  // query parameters: storeId
], getSyncStatus);

export default router;
