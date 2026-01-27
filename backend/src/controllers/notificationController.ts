import { Request, Response, NextFunction } from 'express';
import { 
  Notification, 
  NotificationType, 
  NotificationPriority, 
  NotificationStatus 
} from '../entities/Notification';
import { User } from '../entities/User';
import { Product } from '../entities/Product';
import { Order } from '../entities/Order';
import { Customer } from '../entities/Customer';
import { AppDataSource } from '../config/database';

const notificationRepository = AppDataSource.getRepository(Notification);
const userRepository = AppDataSource.getRepository(User);
const productRepository = AppDataSource.getRepository(Product);
const orderRepository = AppDataSource.getRepository(Order);
const customerRepository = AppDataSource.getRepository(Customer);

// Helper function to create notifications
export const createNotification = async (
  tenantId: string,
  title: string,
  message: string,
  type: NotificationType,
  priority: NotificationPriority = NotificationPriority.MEDIUM,
  userId?: string,
  storeId?: string,
  metadata?: any
): Promise<Notification> => {
  const notification = new Notification();
  notification.title = title;
  notification.message = message;
  notification.type = type;
  notification.priority = priority;
  notification.tenantId = tenantId;
  notification.userId = userId || null;
  notification.storeId = storeId || null;
  notification.metadata = metadata || {};

  return await notificationRepository.save(notification);
};

// Helper function to create low stock alerts
export const checkLowStockAlerts = async (tenantId: string, storeId?: string) => {
  const whereClause: any = { tenantId };
  if (storeId) {
    whereClause.storeId = storeId;
  }

  const products = await productRepository.find({
    where: whereClause
  });

  const lowStockProducts = products.filter(product => 
    product.stock <= product.minStock && product.stock > 0
  );

  const outOfStockProducts = products.filter(product => product.stock === 0);

  // Create low stock notifications
  for (const product of lowStockProducts) {
    await createNotification(
      tenantId,
      'Low Stock Alert',
      `Product "${product.name}" (SKU: ${product.sku}) is running low on stock. Current stock: ${product.stock}`,
      NotificationType.LOW_STOCK,
      NotificationPriority.HIGH,
      undefined,
      storeId,
      {
        entityId: product.id,
        entityType: 'product',
        actionUrl: `/products/${product.id}`
      }
    );
  }

  // Create out of stock notifications
  for (const product of outOfStockProducts) {
    await createNotification(
      tenantId,
      'Out of Stock Alert',
      `Product "${product.name}" (SKU: ${product.sku}) is out of stock!`,
      NotificationType.OUT_OF_STOCK,
      NotificationPriority.URGENT,
      undefined,
      storeId,
      {
        entityId: product.id,
        entityType: 'product',
        actionUrl: `/products/${product.id}`
      }
    );
  }
};

export const getAllNotifications = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const { type, status, priority, unreadOnly } = req.query;

    // Build query based on user role
    let whereClause: any = {};
    
    if (user.role === 'super_admin') {
      // Super admin can see all notifications
      whereClause = {};
    } else {
      // Other users can only see their tenant's notifications
      whereClause = { tenantId: user.tenantId };
      
      // Non-admin users can only see notifications addressed to them or general ones
      if (!['admin', 'manager'].includes(user.role)) {
        whereClause.userId = user.id;
      }
    }

    // Add filters
    if (type && type !== 'all') {
      whereClause.type = type;
    }
    if (status && status !== 'all') {
      whereClause.status = status;
    }
    if (priority && priority !== 'all') {
      whereClause.priority = priority;
    }
    if (unreadOnly === 'true') {
      whereClause.status = NotificationStatus.UNREAD;
    }

    const notifications = await notificationRepository.find({
      where: whereClause,
      relations: ['tenant', 'user'],
      order: { createdAt: 'DESC' },
      take: 50 // Limit to 50 most recent
    });

    res.status(200).json({
      status: 'success',
      data: notifications
    });
  } catch (error) {
    next(error);
  }
};

export const getNotificationById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const notification = await notificationRepository.findOne({
      where: { id: id as string },
      relations: ['tenant', 'user']
    });

    if (!notification) {
      return res.status(404).json({
        status: 'error',
        message: 'Notification not found'
      });
    }

    // Check access permissions
    if (user.role === 'super_admin') {
      // Super admin can access any notification
    } else {
      if (notification.tenantId !== user.tenantId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
      
      // Non-admin users can only access notifications addressed to them or general ones
      if (!['admin', 'manager'].includes(user.role) && 
          notification.userId && notification.userId !== user.id) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
    }

    res.status(200).json({
      status: 'success',
      data: notification
    });
  } catch (error) {
    next(error);
  }
};

export const markAsRead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const notification = await notificationRepository.findOne({ 
      where: { id: id as string } 
    });

    if (!notification) {
      return res.status(404).json({
        status: 'error',
        message: 'Notification not found'
      });
    }

    // Check access permissions (same as getNotificationById)
    if (user.role !== 'super_admin') {
      if (notification.tenantId !== user.tenantId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
      
      if (!['admin', 'manager'].includes(user.role) && 
          notification.userId && notification.userId !== user.id) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
    }

    // Mark as read
    notification.status = NotificationStatus.READ;
    notification.readAt = new Date();
    await notificationRepository.save(notification);

    res.status(200).json({
      status: 'success',
      message: 'Notification marked as read',
      data: {
        id: notification.id,
        status: notification.status,
        readAt: notification.readAt
      }
    });
  } catch (error) {
    next(error);
  }
};

export const markAllAsRead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;

    // Build query based on user role
    let whereClause: any = { status: NotificationStatus.UNREAD };
    
    if (user.role === 'super_admin') {
      // Super admin can mark all notifications as read
      whereClause = {};
    } else {
      whereClause.tenantId = user.tenantId;
      
      // Non-admin users can only mark their own notifications as read
      if (!['admin', 'manager'].includes(user.role)) {
        whereClause.userId = user.id;
      }
    }

    await notificationRepository.update(whereClause, {
      status: NotificationStatus.READ,
      readAt: new Date()
    });

    res.status(200).json({
      status: 'success',
      message: 'All notifications marked as read'
    });
  } catch (error) {
    next(error);
  }
};

export const deleteNotification = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const notification = await notificationRepository.findOne({ 
      where: { id: id as string } 
    });

    if (!notification) {
      return res.status(404).json({
        status: 'error',
        message: 'Notification not found'
      });
    }

    // Check access permissions
    if (user.role === 'super_admin') {
      // Super admin can delete any notification
    } else if (['admin', 'manager'].includes(user.role)) {
      if (notification.tenantId !== user.tenantId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
    } else {
      if (notification.tenantId !== user.tenantId || 
          (notification.userId && notification.userId !== user.id)) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
    }

    await notificationRepository.remove(notification);

    res.status(200).json({
      status: 'success',
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const getUnreadCount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;

    // Build query based on user role
    let whereClause: any = { status: NotificationStatus.UNREAD };
    
    if (user.role === 'super_admin') {
      // Super admin sees all unread notifications
      whereClause = {};
    } else {
      whereClause.tenantId = user.tenantId;
      
      // Non-admin users only see their own unread notifications
      if (!['admin', 'manager'].includes(user.role)) {
        whereClause.userId = user.id;
      }
    }

    const count = await notificationRepository.count({ where: whereClause });

    res.status(200).json({
      status: 'success',
      data: { unreadCount: count }
    });
  } catch (error) {
    next(error);
  }
};

export const createCustomNotification = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const {
      title,
      message,
      type,
      priority,
      userId,
      storeId,
      metadata
    } = req.body;

    // Only admins and managers can create custom notifications
    if (!['super_admin', 'admin', 'manager'].includes(user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    const notification = await createNotification(
      user.role === 'super_admin' ? req.body.tenantId : user.tenantId,
      title,
      message,
      type as NotificationType,
      priority as NotificationPriority,
      userId,
      storeId,
      metadata
    );

    res.status(201).json({
      status: 'success',
      data: notification
    });
  } catch (error) {
    next(error);
  }
};
