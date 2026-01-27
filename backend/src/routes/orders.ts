import { Router } from 'express';
import { body } from 'express-validator';
import {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrder,
  updateOrderStatus,
  addPayment,
  getSalesReport
} from '../controllers/orderController';
import { protect, restrictTo } from '../middleware/auth';

const router = Router();

// All order routes require authentication
router.use(protect);

// GET /api/orders - Get all orders (filtered by user permissions)
router.get('/', getAllOrders);

// GET /api/orders/sales-report - Get sales report
router.get('/sales-report', getSalesReport);

// GET /api/orders/:id - Get order by ID
router.get('/:id', getOrderById);

// POST /api/orders - Create new order
router.post('/', [
  body('type').isIn(['in_store', 'online', 'phone', 'delivery', 'pickup']).withMessage('Invalid order type'),
  body('storeId').notEmpty().withMessage('Store ID is required'),
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.productId').notEmpty().withMessage('Product ID is required for each item'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('payments').optional().isArray().withMessage('Payments must be an array'),
  body('payments.*.method').isIn(['cash', 'card', 'mobile_money', 'online', 'bank_transfer']).withMessage('Invalid payment method'),
  body('payments.*.amount').isFloat({ min: 0 }).withMessage('Payment amount must be non-negative')
], createOrder);

// PUT /api/orders/:id - Update order
router.put('/:id', [
  body('status').optional().isIn(['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'completed', 'cancelled', 'refunded']).withMessage('Invalid order status'),
  body('paymentStatus').optional().isIn(['pending', 'paid', 'partially_paid', 'refunded', 'failed']).withMessage('Invalid payment status'),
  body('notes').optional().notEmpty().withMessage('Notes cannot be empty')
], updateOrder);

// PATCH /api/orders/:id/status - Update order status
router.patch('/:id/status', [
  body('status').isIn(['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'completed', 'cancelled', 'refunded']).withMessage('Invalid order status')
], updateOrderStatus);

// POST /api/orders/:id/payments - Add payment to order
router.post('/:id/payments', [
  body('method').isIn(['cash', 'card', 'mobile_money', 'online', 'bank_transfer']).withMessage('Invalid payment method'),
  body('amount').isFloat({ min: 0 }).withMessage('Payment amount must be non-negative'),
  body('transactionId').optional().notEmpty().withMessage('Transaction ID cannot be empty')
], addPayment);

export default router;
