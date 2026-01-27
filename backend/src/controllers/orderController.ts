import { Request, Response, NextFunction } from 'express';
import { Order, OrderStatus, OrderType, PaymentStatus } from '../entities/Order';
import { Product } from '../entities/Product';
import { Customer } from '../entities/Customer';
import { Store } from '../entities/Store';
import { AppDataSource } from '../config/database';

const orderRepository = AppDataSource.getRepository(Order);
const productRepository = AppDataSource.getRepository(Product);
const customerRepository = AppDataSource.getRepository(Customer);

export const getAllOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const { status, type, paymentStatus, startDate, endDate } = req.query;
    
    // Build query based on user role and filters
    let whereClause: any = {};
    
    if (user.role === 'super_admin') {
      // Super admin can see all orders
      whereClause = {};
    } else if (user.role === 'tenant_admin') {
      // Tenant admin can see all orders from their tenant
      whereClause = { tenantId: user.tenantId };
    } else {
      // Staff can only see orders from their store
      whereClause = { 
        tenantId: user.tenantId,
        storeId: user.storeId 
      };
    }

    // Add filters
    if (status && status !== 'all') {
      whereClause.status = status;
    }
    if (type && type !== 'all') {
      whereClause.type = type;
    }
    if (paymentStatus && paymentStatus !== 'all') {
      whereClause.paymentStatus = paymentStatus;
    }

    const orders = await orderRepository.find({
      where: whereClause,
      relations: ['tenant', 'store', 'customer'],
      order: { createdAt: 'DESC' }
    });

    res.status(200).json({
      status: 'success',
      data: orders
    });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const order = await orderRepository.findOne({
      where: { id: id as string },
      relations: ['tenant', 'store', 'customer']
    });

    if (!order) {
      return res.status(404).json({
        status: 'error',
        message: 'Order not found'
      });
    }

    // Check access permissions
    if (user.role === 'super_admin') {
      // Super admin can access any order
    } else if (user.role === 'tenant_admin') {
      if (order.tenantId !== user.tenantId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
    } else {
      if (order.tenantId !== user.tenantId || order.storeId !== user.storeId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
    }

    res.status(200).json({
      status: 'success',
      data: order
    });
  } catch (error) {
    next(error);
  }
};

export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const {
      type,
      customerId,
      storeId,
      items,
      payments,
      notes,
      delivery
    } = req.body;

    // Validate items and calculate totals
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await productRepository.findOne({
        where: { 
          id: item.productId,
          tenantId: user.role === 'super_admin' ? req.body.tenantId : user.tenantId 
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
    const store = await orderRepository.manager.findOne(Store, {
      where: { id: storeId }
    });

    const tax = subtotal * (store?.settings?.taxRate || 0) / 100;
    const deliveryFee = delivery ? (store?.settings?.deliveryFee || 0) : 0;
    const total = subtotal + tax + deliveryFee;

    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

    // Create new order
    const order = new Order();
    order.orderNumber = orderNumber;
    order.type = type as OrderType;
    order.status = OrderStatus.PENDING;
    order.paymentStatus = PaymentStatus.PENDING;
    order.subtotal = subtotal;
    order.tax = tax;
    order.deliveryFee = deliveryFee;
    order.discount = 0;
    order.total = total;
    order.items = orderItems;
    order.payments = payments || [];
    order.customerId = customerId;
    order.storeId = storeId;
    order.tenantId = user.role === 'super_admin' ? req.body.tenantId : user.tenantId;
    order.notes = notes;
    order.delivery = delivery;
    order.metadata = {
      source: 'pos',
      channel: type,
      staffId: user.id
    };

    await orderRepository.save(order);

    res.status(201).json({
      status: 'success',
      data: order
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;
    const updates = req.body;

    const order = await orderRepository.findOne({ where: { id: id as string } });
    if (!order) {
      return res.status(404).json({
        status: 'error',
        message: 'Order not found'
      });
    }

    // Check access permissions
    if (user.role === 'super_admin') {
      // Super admin can update any order
    } else if (user.role === 'tenant_admin') {
      if (order.tenantId !== user.tenantId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
    } else {
      if (order.tenantId !== user.tenantId || order.storeId !== user.storeId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
    }

    // Update order fields
    Object.assign(order, updates);
    await orderRepository.save(order);

    res.status(200).json({
      status: 'success',
      data: order
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;
    const { status } = req.body;

    const order = await orderRepository.findOne({ where: { id: id as string } });
    if (!order) {
      return res.status(404).json({
        status: 'error',
        message: 'Order not found'
      });
    }

    // Check access permissions
    if (user.role === 'super_admin') {
      // Super admin can update any order
    } else if (user.role === 'tenant_admin') {
      if (order.tenantId !== user.tenantId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
    } else {
      if (order.tenantId !== user.tenantId || order.storeId !== user.storeId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
    }

    order.status = status as OrderStatus;
    await orderRepository.save(order);

    res.status(200).json({
      status: 'success',
      data: order
    });
  } catch (error) {
    next(error);
  }
};

export const addPayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;
    const { method, amount, transactionId } = req.body;

    const order = await orderRepository.findOne({ where: { id: id as string } });
    if (!order) {
      return res.status(404).json({
        status: 'error',
        message: 'Order not found'
      });
    }

    // Check access permissions
    if (user.role === 'super_admin') {
      // Super admin can update any order
    } else if (user.role === 'tenant_admin') {
      if (order.tenantId !== user.tenantId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
    } else {
      if (order.tenantId !== user.tenantId || order.storeId !== user.storeId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
    }

    // Add payment
    const payment = {
      method,
      amount,
      transactionId,
      status: PaymentStatus.PAID,
      timestamp: new Date()
    };

    order.payments = [...(order.payments || []), payment];

    // Update payment status
    const totalPaid = order.payments.reduce((sum, p) => sum + p.amount, 0);
    if (totalPaid >= order.total) {
      order.paymentStatus = PaymentStatus.PAID;
    } else if (totalPaid > 0) {
      order.paymentStatus = PaymentStatus.PARTIALLY_PAID;
    }

    await orderRepository.save(order);

    res.status(200).json({
      status: 'success',
      data: order
    });
  } catch (error) {
    next(error);
  }
};

export const getSalesReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const { startDate, endDate, storeId } = req.query;

    let whereClause: any = {};
    
    if (user.role === 'super_admin') {
      // Super admin can see all sales
      whereClause = {};
    } else if (user.role === 'tenant_admin') {
      whereClause = { tenantId: user.tenantId };
    } else {
      whereClause = { 
        tenantId: user.tenantId,
        storeId: user.storeId 
      };
    }

    // Add date range filter
    if (startDate && endDate) {
      whereClause.createdAt = {
        $gte: new Date(startDate as string),
        $lte: new Date(endDate as string)
      } as any;
    }

    // Add store filter for tenant admin
    if (storeId && user.role === 'tenant_admin') {
      whereClause.storeId = storeId;
    }

    const orders = await orderRepository.find({
      where: whereClause,
      relations: ['store', 'customer']
    });

    // Calculate sales metrics
    const totalSales = orders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = orders.length;
    const averageOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;
    
    const salesByStatus = orders.reduce((acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const salesByType = orders.reduce((acc, order) => {
      acc[order.type] = (acc[order.type] || 0) + order.total;
      return acc;
    }, {} as Record<string, number>);

    const topProducts = orders.reduce((acc, order) => {
      order.items.forEach(item => {
        const existing = acc.find(p => p.productId === item.productId);
        if (existing) {
          existing.quantity += item.quantity;
          existing.revenue += item.totalPrice;
        } else {
          acc.push({
            productId: item.productId,
            productName: item.productName,
            quantity: item.quantity,
            revenue: item.totalPrice
          });
        }
      });
      return acc;
    }, [] as any[]).sort((a, b) => b.revenue - a.revenue).slice(0, 10);

    res.status(200).json({
      status: 'success',
      data: {
        summary: {
          totalSales,
          totalOrders,
          averageOrderValue,
          period: { startDate, endDate }
        },
        salesByStatus,
        salesByType,
        topProducts,
        orders
      }
    });
  } catch (error) {
    next(error);
  }
};
