import { Request, Response, NextFunction } from 'express';
import { Order, OrderStatus, OrderType } from '../entities/Order';
import { Product } from '../entities/Product';
import { AppDataSource } from '../config/database';
import { checkLowStockAlerts } from './notificationController';

const orderRepository = AppDataSource.getRepository(Order);
const productRepository = AppDataSource.getRepository(Product);

export const syncOfflineData = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const { orders, lastSyncTime } = req.body;

    if (!Array.isArray(orders)) {
      return res.status(400).json({
        status: 'error',
        message: 'Orders must be an array'
      });
    }

    const syncResults = [];
    const conflicts = [];

    for (const offlineOrder of orders) {
      try {
        // Check if order already exists
        const existingOrder = await orderRepository.findOne({
          where: { orderNumber: offlineOrder.orderNumber }
        });

        if (existingOrder) {
          // Handle conflict - compare timestamps
          const offlineTime = new Date(offlineOrder.createdAt);
          const existingTime = existingOrder.createdAt;

          if (offlineTime > existingTime) {
            // Offline version is newer, update existing
            Object.assign(existingOrder, {
              ...offlineOrder,
              tenantId: user.tenantId,
              storeId: user.storeId,
              updatedAt: new Date()
            });
            
            await orderRepository.save(existingOrder);
            syncResults.push({
              orderNumber: offlineOrder.orderNumber,
              action: 'updated',
              status: 'success'
            });
          } else {
            // Existing version is newer, report conflict
            conflicts.push({
              orderNumber: offlineOrder.orderNumber,
              reason: 'Server version is newer',
              serverVersion: existingOrder.updatedAt,
              offlineVersion: offlineOrder.updatedAt
            });
          }
        } else {
          // Create new order
          const newOrder = new Order();
          Object.assign(newOrder, {
            ...offlineOrder,
            tenantId: user.tenantId,
            storeId: user.storeId,
            createdAt: new Date(offlineOrder.createdAt),
            updatedAt: new Date()
          });

          await orderRepository.save(newOrder);
          syncResults.push({
            orderNumber: offlineOrder.orderNumber,
            action: 'created',
            status: 'success'
          });

          // Update product stock
          for (const item of offlineOrder.items || []) {
            const product = await productRepository.findOne({
              where: { 
                id: item.productId,
                tenantId: user.tenantId
              }
            });

            if (product) {
              product.stock = Math.max(0, product.stock - item.quantity);
              await productRepository.save(product);
            }
          }
        }
      } catch (error) {
        syncResults.push({
          orderNumber: offlineOrder.orderNumber,
          action: 'failed',
          status: 'error',
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    // Check for low stock alerts after sync
    await checkLowStockAlerts(user.tenantId, user.storeId);

    res.status(200).json({
      status: 'success',
      data: {
        syncResults,
        conflicts,
        syncedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getOfflineData = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const { lastSyncTime, storeId } = req.query;

    // Build query based on user role
    let whereClause: any = {};
    
    if (user.role === 'super_admin') {
      // Super admin can get all data
      whereClause = {};
    } else if (user.role === 'admin') {
      // Admin can get all tenant data
      whereClause = { tenantId: user.tenantId };
    } else {
      // Staff can only get their store data
      whereClause = { 
        tenantId: user.tenantId,
        storeId: user.storeId 
      };
    }

    // Add store filter if specified
    if (storeId && storeId !== 'all') {
      whereClause.storeId = storeId;
    }

    // Add time filter if specified
    if (lastSyncTime) {
      whereClause.updatedAt = {
        $gte: new Date(lastSyncTime as string)
      } as any;
    }

    // Get updated orders
    const orders = await orderRepository.find({
      where: whereClause,
      relations: ['customer', 'store'],
      order: { updatedAt: 'DESC' },
      take: 1000 // Limit to prevent large responses
    });

    // Get updated products
    const products = await productRepository.find({
      where: whereClause,
      relations: ['store'],
      order: { updatedAt: 'DESC' },
      take: 1000
    });

    res.status(200).json({
      status: 'success',
      data: {
        orders,
        products,
        syncedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
};

export const validateOfflineOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const { order } = req.body;

    if (!order || !order.items || !Array.isArray(order.items)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid order data'
      });
    }

    const validationResults = {
      isValid: true,
      errors: [] as Array<{
        productId: any;
        productName?: string;
        message: string;
        availableStock?: number;
        requestedQuantity?: any;
        oldPrice?: any;
        newPrice?: number;
      }>,
      warnings: [] as Array<{
        productId: any;
        productName: string;
        message: string;
        oldPrice: any;
        newPrice: number;
      }>,
      updatedProducts: [] as Array<{
        id: string;
        name: string;
        sku: string;
        price: number;
        stock: number;
        minStock: number;
      }>
    };

    // Validate each item
    for (const item of order.items) {
      try {
        const product = await productRepository.findOne({
          where: { 
            id: item.productId,
            tenantId: user.tenantId,
            status: 'active' as any
          }
        });

        if (!product) {
          validationResults.isValid = false;
          validationResults.errors.push({
            productId: item.productId,
            message: 'Product not found or inactive'
          });
          continue;
        }

        // Check price changes
        if (Math.abs(product.price - item.unitPrice) > 0.01) {
          validationResults.warnings.push({
            productId: item.productId,
            productName: product.name,
            message: `Price has changed from ${item.unitPrice} to ${product.price}`,
            oldPrice: item.unitPrice,
            newPrice: product.price
          });
        }

        // Check stock availability
        if (product.stock < item.quantity) {
          validationResults.isValid = false;
          validationResults.errors.push({
            productId: item.productId,
            productName: product.name,
            message: `Insufficient stock. Available: ${product.stock}, Requested: ${item.quantity}`,
            availableStock: product.stock,
            requestedQuantity: item.quantity
          });
        }

        // Include updated product info
        validationResults.updatedProducts.push({
          id: product.id,
          name: product.name,
          sku: product.sku,
          price: product.price,
          stock: product.stock,
          minStock: product.minStock
        });

      } catch (error) {
        validationResults.isValid = false;
        validationResults.errors.push({
          productId: item.productId,
          message: 'Error validating product'
        });
      }
    }

    res.status(200).json({
      status: 'success',
      data: validationResults
    });
  } catch (error) {
    next(error);
  }
};

export const getOfflineConfig = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;

    // Offline configuration based on user role and tenant settings
    const config = {
      enabled: true,
      maxOfflineOrders: 100,
      autoSync: true,
      syncInterval: 300000, // 5 minutes in milliseconds
      conflictResolution: 'manual', // 'manual', 'server_wins', 'client_wins'
      dataRetention: {
        orders: 30, // days
        products: 7, // days
        customers: 30 // days
      },
      features: {
        createOrders: true,
        viewProducts: true,
        viewCustomers: true,
        processPayments: ['cash', 'card'], // Available payment methods offline
        printReceipts: true
      },
      limits: {
        maxOrderItems: 50,
        maxOrderValue: 10000,
        maxOfflineTime: 86400000 // 24 hours in milliseconds
      }
    };

    // Adjust config based on user role
    if (user.role === 'cashier') {
      config.features.processPayments = ['cash'];
      config.limits.maxOrderValue = 5000;
    }

    res.status(200).json({
      status: 'success',
      data: config
    });
  } catch (error) {
    next(error);
  }
};

export const getSyncStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const { storeId } = req.query;

    // Build query based on user role
    let whereClause: any = {};
    
    if (user.role === 'super_admin') {
      whereClause = {};
    } else if (user.role === 'admin') {
      whereClause = { tenantId: user.tenantId };
    } else {
      whereClause = { 
        tenantId: user.tenantId,
        storeId: user.storeId 
      };
    }

    if (storeId && storeId !== 'all') {
      whereClause.storeId = storeId;
    }

    // Get counts for sync status
    const totalOrders = await orderRepository.count({ where: whereClause });
    const totalProducts = await productRepository.count({ 
      where: { ...whereClause, status: 'active' as any }
    });

    // Get last sync time (this would typically come from a sync log table)
    const lastSyncTime = new Date(); // Placeholder - would come from actual sync logs

    const syncStatus = {
      isConnected: true, // Would check actual connection status
      lastSyncTime: lastSyncTime.toISOString(),
      pendingSyncs: 0, // Would count pending offline records
      dataCounts: {
        orders: totalOrders,
        products: totalProducts
      },
      status: 'synced' // 'syncing', 'synced', 'error', 'offline'
    };

    res.status(200).json({
      status: 'success',
      data: syncStatus
    });
  } catch (error) {
    next(error);
  }
};
