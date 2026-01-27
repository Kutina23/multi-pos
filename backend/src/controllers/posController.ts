import { Request, Response, NextFunction } from 'express';
import { Order, OrderStatus, OrderType, PaymentStatus } from '../entities/Order';
import { Product } from '../entities/Product';
import { Customer } from '../entities/Customer';
import { Store } from '../entities/Store';
import { AppDataSource } from '../config/database';

const orderRepository = AppDataSource.getRepository(Order);
const productRepository = AppDataSource.getRepository(Product);
const customerRepository = AppDataSource.getRepository(Customer);
const storeRepository = AppDataSource.getRepository(Store);

export const getPOSData = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const storeId = user.storeId || req.query.storeId;

    // Get store information
    const store = await storeRepository.findOne({
      where: { id: storeId as string }
    });

    if (!store) {
      return res.status(404).json({
        status: 'error',
        message: 'Store not found'
      });
    }

    // Get products for POS
    const products = await productRepository.find({
      where: { 
        tenantId: user.tenantId,
        status: 'active' as any
      },
      order: { name: 'ASC' }
    });

    // Get recent orders
    const recentOrders = await orderRepository.find({
      where: { 
        storeId: storeId as string,
        tenantId: user.tenantId
      },
      relations: ['customer'],
      order: { createdAt: 'DESC' },
      take: 10
    });

    // Get customers for quick lookup
    const customers = await customerRepository.find({
      where: { 
        tenantId: user.tenantId,
        status: 'active' as any
      },
      order: { name: 'ASC' },
      take: 50
    });

    res.status(200).json({
      status: 'success',
      data: {
        store,
        products,
        recentOrders,
        customers
      }
    });
  } catch (error) {
    next(error);
  }
};

export const quickSale = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const {
      items,
      customerId,
      paymentMethod,
      amountPaid,
      discount = 0,
      notes
    } = req.body;

    const storeId = user.storeId || req.body.storeId;

    // Validate items and calculate totals
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await productRepository.findOne({
        where: { 
          id: item.productId,
          tenantId: user.tenantId,
          status: 'active' as any
        }
      });

      if (!product) {
        return res.status(400).json({
          status: 'error',
          message: `Product with ID ${item.productId} not found`
        });
      }

      // Check stock
      if (product.stock < item.quantity) {
        return res.status(400).json({
          status: 'error',
          message: `Insufficient stock for product ${product.name}. Available: ${product.stock}, Requested: ${item.quantity}`
        });
      }

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        quantity: item.quantity,
        unitPrice: product.price,
        totalPrice: itemTotal,
        cost: product.cost
      });

      // Update stock
      product.stock -= item.quantity;
      await productRepository.save(product);
    }

    // Get store for tax calculation
    const store = await storeRepository.findOne({
      where: { id: storeId }
    });

    const tax = subtotal * (store?.settings?.taxRate || 0) / 100;
    const total = subtotal + tax - discount;

    // Generate order number
    const orderNumber = `POS-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

    // Create new order
    const order = new Order();
    order.orderNumber = orderNumber;
    order.type = OrderType.IN_STORE;
    order.status = OrderStatus.COMPLETED;
    order.subtotal = subtotal;
    order.tax = tax;
    order.discount = discount;
    order.total = total;
    order.items = orderItems;
    order.customerId = customerId;
    order.storeId = storeId;
    order.tenantId = user.tenantId;
    order.notes = notes;
    order.metadata = {
      source: 'pos',
      channel: 'in_store',
      staffId: user.id
    };

    // Add payment
    const payment = {
      method: paymentMethod,
      amount: amountPaid,
      status: PaymentStatus.PAID,
      timestamp: new Date()
    };

    order.payments = [payment];
    order.paymentStatus = amountPaid >= total ? PaymentStatus.PAID : PaymentStatus.PARTIALLY_PAID;

    await orderRepository.save(order);

    res.status(201).json({
      status: 'success',
      data: order
    });
  } catch (error) {
    next(error);
  }
};

export const searchProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const { q, category } = req.query;

    let whereClause: any = {
      tenantId: user.tenantId,
      status: 'active' as any
    };

    if (q) {
      whereClause.name = { $like: `%${q}%` } as any;
    }

    if (category && category !== 'all') {
      whereClause.category = category;
    }

    const products = await productRepository.find({
      where: whereClause,
      order: { name: 'ASC' },
      take: 20
    });

    res.status(200).json({
      status: 'success',
      data: products
    });
  } catch (error) {
    next(error);
  }
};

export const searchCustomers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const { q } = req.query;

    let whereClause: any = {
      tenantId: user.tenantId,
      status: 'active' as any
    };

    if (q) {
      whereClause.name = { $like: `%${q}%` } as any;
    }

    const customers = await customerRepository.find({
      where: whereClause,
      order: { name: 'ASC' },
      take: 20
    });

    res.status(200).json({
      status: 'success',
      data: customers
    });
  } catch (error) {
    next(error);
  }
};

export const holdOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const {
      items,
      customerId,
      notes,
      holdName
    } = req.body;

    // Create a held order (stored as metadata or in a separate table)
    const heldOrder = {
      id: `HOLD-${Date.now()}`,
      name: holdName || `Order ${Date.now()}`,
      items,
      customerId,
      notes,
      createdBy: user.id,
      createdAt: new Date(),
      storeId: user.storeId,
      tenantId: user.tenantId
    };

    // In a real implementation, you would save this to a held_orders table
    // For now, we'll just return it (you could store in Redis or session)

    res.status(201).json({
      status: 'success',
      data: heldOrder
    });
  } catch (error) {
    next(error);
  }
};

export const getHeldOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;

    // In a real implementation, you would fetch from held_orders table
    const heldOrders: any[] = []; // Placeholder

    res.status(200).json({
      status: 'success',
      data: heldOrders
    });
  } catch (error) {
    next(error);
  }
};

export const getTodaySales = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const storeId = user.storeId || req.query.storeId;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const orders = await orderRepository.find({
      where: {
        storeId: storeId as string,
        tenantId: user.tenantId,
        createdAt: {
          $gte: today,
          $lt: tomorrow
        } as any
      },
      relations: ['customer']
    });

    const totalSales = orders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = orders.length;
    const averageOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

    const salesByPaymentMethod = orders.reduce((acc, order) => {
      order.payments?.forEach(payment => {
        acc[payment.method] = (acc[payment.method] || 0) + payment.amount;
      });
      return acc;
    }, {} as Record<string, number>);

    const hourlySales = Array.from({ length: 24 }, (_, hour) => {
      const hourOrders = orders.filter(order => {
        const orderHour = new Date(order.createdAt).getHours();
        return orderHour === hour;
      });
      
      return {
        hour,
        sales: hourOrders.reduce((sum, order) => sum + order.total, 0),
        orders: hourOrders.length
      };
    });

    res.status(200).json({
      status: 'success',
      data: {
        summary: {
          totalSales,
          totalOrders,
          averageOrderValue,
          date: today.toISOString().split('T')[0]
        },
        salesByPaymentMethod,
        hourlySales,
        orders
      }
    });
  } catch (error) {
    next(error);
  }
};

export const openCashDrawer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const { reason } = req.body;

    // Log cash drawer opening
    const logEntry = {
      action: 'cash_drawer_opened',
      reason: reason || 'Manual opening',
      userId: user.id,
      storeId: user.storeId,
      tenantId: user.tenantId,
      timestamp: new Date()
    };

    // In a real implementation, you would:
    // 1. Send command to cash drawer hardware
    // 2. Log the action for audit purposes
    // 3. Check permissions

    res.status(200).json({
      status: 'success',
      message: 'Cash drawer opened successfully',
      data: logEntry
    });
  } catch (error) {
    next(error);
  }
};
