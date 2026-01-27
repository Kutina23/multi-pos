import { Router } from 'express';
import { body } from 'express-validator';
import {
  getPOSData,
  quickSale,
  searchProducts,
  searchCustomers,
  holdOrder,
  getHeldOrders,
  getTodaySales,
  openCashDrawer
} from '../controllers/posController';
import { protect, restrictTo } from '../middleware/auth';

const router = Router();

// All POS routes require authentication
router.use(protect);

// GET /api/pos - Get POS data (products, recent orders, customers)
router.get('/', getPOSData);

// GET /api/pos/search/products - Search products for POS
router.get('/search/products', searchProducts);

// GET /api/pos/search/customers - Search customers for POS
router.get('/search/customers', searchCustomers);

// GET /api/pos/held-orders - Get held orders
router.get('/held-orders', getHeldOrders);

// GET /api/pos/today-sales - Get today's sales summary
router.get('/today-sales', getTodaySales);

// POST /api/pos/quick-sale - Process a quick sale
router.post('/quick-sale', [
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.productId').notEmpty().withMessage('Product ID is required for each item'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('paymentMethod').isIn(['cash', 'card', 'mobile_money', 'online', 'bank_transfer']).withMessage('Invalid payment method'),
  body('amountPaid').isFloat({ min: 0 }).withMessage('Amount paid must be non-negative'),
  body('discount').optional().isFloat({ min: 0 }).withMessage('Discount must be non-negative')
], quickSale);

// POST /api/pos/hold-order - Hold an order for later
router.post('/hold-order', [
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.productId').notEmpty().withMessage('Product ID is required for each item'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('holdName').optional().notEmpty().withMessage('Hold name cannot be empty')
], holdOrder);

// POST /api/pos/open-cash-drawer - Open cash drawer
router.post('/open-cash-drawer', [
  restrictTo('super_admin', 'tenant_admin', 'manager', 'cashier'),
  body('reason').optional().notEmpty().withMessage('Reason cannot be empty')
], openCashDrawer);

export default router;
