import { Router } from 'express';
import { body } from 'express-validator';
import {
  getAllNotifications,
  getNotificationById,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUnreadCount,
  createCustomNotification
} from '../controllers/notificationController';
import { protect, restrictTo } from '../middleware/auth';

const router = Router();

// All notification routes require authentication
router.use(protect);

// GET /api/notifications - Get all notifications (filtered by user permissions)
router.get('/', getAllNotifications);

// GET /api/notifications/unread-count - Get unread notification count
router.get('/unread-count', getUnreadCount);

// GET /api/notifications/:id - Get notification by ID
router.get('/:id', getNotificationById);

// PATCH /api/notifications/:id/read - Mark notification as read
router.patch('/:id/read', markAsRead);

// PATCH /api/notifications/mark-all-read - Mark all notifications as read
router.patch('/mark-all-read', markAllAsRead);

// DELETE /api/notifications/:id - Delete notification
router.delete('/:id', deleteNotification);

// POST /api/notifications - Create custom notification (requires admin/manager permission)
router.post('/', [
  restrictTo('super_admin', 'admin', 'manager'),
  body('title').notEmpty().withMessage('Title is required'),
  body('message').notEmpty().withMessage('Message is required'),
  body('type').isIn(['low_stock', 'out_of_stock', 'new_order', 'order_status_update', 'payment_received', 'customer_signup', 'staff_login', 'system_alert', 'maintenance', 'backup_complete', 'security_alert']).withMessage('Invalid notification type'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority'),
  body('userId').optional().isUUID().withMessage('User ID must be a valid UUID'),
  body('storeId').optional().isUUID().withMessage('Store ID must be a valid UUID'),
  body('tenantId').optional().isUUID().withMessage('Tenant ID must be a valid UUID')
], createCustomNotification);

export default router;
