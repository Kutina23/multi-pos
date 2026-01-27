import { Request, Response, NextFunction } from 'express';
import { Order, OrderStatus, OrderType } from '../entities/Order';
import { Product } from '../entities/Product';
import { Customer } from '../entities/Customer';
import { User, UserRole } from '../entities/User';
import { Store } from '../entities/Store';
import { AppDataSource } from '../config/database';

const orderRepository = AppDataSource.getRepository(Order);
const productRepository = AppDataSource.getRepository(Product);
const customerRepository = AppDataSource.getRepository(Customer);
const userRepository = AppDataSource.getRepository(User);
const storeRepository = AppDataSource.getRepository(Store);

export const getSalesReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const { startDate, endDate, storeId, type } = req.query;

    // Build query based on user role
    let whereClause: any = {};
    
    if (user.role === UserRole.SUPER_ADMIN) {
      // Super admin can see all data
      whereClause = {};
    } else if (user.role === UserRole.ADMIN) {
      // Tenant admin can see all tenant data
      whereClause = { tenantId: user.tenantId };
    } else {
      // Staff can only see their store data
      whereClause = { 
        tenantId: user.tenantId,
        storeId: user.storeId 
      };
    }

    // Add filters
    if (storeId && storeId !== 'all') {
      whereClause.storeId = storeId;
    }
    if (type && type !== 'all') {
      whereClause.type = type;
    }
    if (startDate && endDate) {
      whereClause.createdAt = {
        $gte: new Date(startDate as string),
        $lte: new Date(endDate as string)
      } as any;
    }

    const orders = await orderRepository.find({
      where: whereClause,
      relations: ['store', 'customer']
    });

    // Calculate metrics
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = orders.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    
    // Sales by status
    const salesByStatus = orders.reduce((acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Sales by type
    const salesByType = orders.reduce((acc, order) => {
      acc[order.type] = (acc[order.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Sales by store
    const salesByStore = orders.reduce((acc, order) => {
      const storeName = order.store?.name || 'Unknown';
      if (!acc[storeName]) {
        acc[storeName] = { revenue: 0, orders: 0 };
      }
      acc[storeName].revenue += order.total;
      acc[storeName].orders += 1;
      return acc;
    }, {} as Record<string, { revenue: number; orders: number }>);

    // Daily sales trend
    const dailySales = orders.reduce((acc, order) => {
      const date = order.createdAt.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = { revenue: 0, orders: 0 };
      }
      acc[date].revenue += order.total;
      acc[date].orders += 1;
      return acc;
    }, {} as Record<string, { revenue: number; orders: number }>);

    // Top selling products
    const productSales = orders.reduce((acc, order) => {
      order.items?.forEach(item => {
        if (!acc[item.productId]) {
          acc[item.productId] = { 
            name: item.productName,
            quantity: 0, 
            revenue: 0 
          };
        }
        acc[item.productId].quantity += item.quantity;
        acc[item.productId].revenue += item.totalPrice;
      });
      return acc;
    }, {} as Record<string, { name: string; quantity: number; revenue: number }>);

    const topProducts = Object.entries(productSales)
      .sort(([,a], [,b]) => b.revenue - a.revenue)
      .slice(0, 10)
      .map(([id, data]) => ({ id, ...data }));

    res.status(200).json({
      status: 'success',
      data: {
        summary: {
          totalRevenue,
          totalOrders,
          averageOrderValue,
          period: { startDate, endDate }
        },
        salesByStatus,
        salesByType,
        salesByStore,
        dailySales,
        topProducts
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getInventoryReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const { storeId, category } = req.query;

    // Build query based on user role
    let whereClause: any = {};
    
    if (user.role !== UserRole.SUPER_ADMIN) {
      whereClause.tenantId = user.tenantId;
    }
    
    if (storeId && storeId !== 'all') {
      whereClause.storeId = storeId;
    }
    
    if (category && category !== 'all') {
      whereClause.category = category;
    }

    const products = await productRepository.find({
      where: whereClause,
      relations: ['store']
    });

    // Calculate inventory metrics
    const totalProducts = products.length;
    const totalStockValue = products.reduce((sum, product) => sum + (product.stock * product.cost), 0);
    const totalRetailValue = products.reduce((sum, product) => sum + (product.stock * product.price), 0);
    
    // Low stock products
    const lowStockProducts = products.filter(product => product.stock <= product.minStock);
    
    // Out of stock products
    const outOfStockProducts = products.filter(product => product.stock === 0);
    
    // Inventory by category
    const inventoryByCategory = products.reduce((acc, product) => {
      if (!acc[product.category]) {
        acc[product.category] = { 
          count: 0, 
          totalStock: 0, 
          totalValue: 0 
        };
      }
      acc[product.category].count += 1;
      acc[product.category].totalStock += product.stock;
      acc[product.category].totalValue += product.stock * product.cost;
      return acc;
    }, {} as Record<string, { count: number; totalStock: number; totalValue: number }>);

    // Inventory by store
    const inventoryByStore = products.reduce((acc, product) => {
      const storeName = product.store?.name || 'Unassigned';
      if (!acc[storeName]) {
        acc[storeName] = { 
          count: 0, 
          totalStock: 0, 
          totalValue: 0 
        };
      }
      acc[storeName].count += 1;
      acc[storeName].totalStock += product.stock;
      acc[storeName].totalValue += product.stock * product.cost;
      return acc;
    }, {} as Record<string, { count: number; totalStock: number; totalValue: number }>);

    res.status(200).json({
      status: 'success',
      data: {
        summary: {
          totalProducts,
          totalStockValue,
          totalRetailValue,
          lowStockCount: lowStockProducts.length,
          outOfStockCount: outOfStockProducts.length
        },
        lowStockProducts: lowStockProducts.slice(0, 20),
        outOfStockProducts: outOfStockProducts.slice(0, 20),
        inventoryByCategory,
        inventoryByStore
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomerReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const { startDate, endDate } = req.query;

    // Build query based on user role
    let whereClause: any = {};
    
    if (user.role !== UserRole.SUPER_ADMIN) {
      whereClause.tenantId = user.tenantId;
    }

    const customers = await customerRepository.find({
      where: whereClause,
      relations: ['tenant']
    });

    // Get orders for customer analysis
    let orderWhereClause: any = {};
    
    if (user.role === UserRole.SUPER_ADMIN) {
      orderWhereClause = {};
    } else if (user.role === UserRole.ADMIN) {
      orderWhereClause = { tenantId: user.tenantId };
    } else {
      orderWhereClause = { 
        tenantId: user.tenantId,
        storeId: user.storeId 
      };
    }

    if (startDate && endDate) {
      orderWhereClause.createdAt = {
        $gte: new Date(startDate as string),
        $lte: new Date(endDate as string)
      } as any;
    }

    const orders = await orderRepository.find({
      where: orderWhereClause,
      relations: ['customer']
    });

    // Calculate customer metrics
    const totalCustomers = customers.length;
    const activeCustomers = customers.filter(c => c.orderCount > 0).length;
    const totalCustomerSpent = customers.reduce((sum, customer) => sum + customer.totalSpent, 0);
    const averageCustomerValue = totalCustomers > 0 ? totalCustomerSpent / totalCustomers : 0;

    // Customer segments
    const customerSegments = {
      new: customers.filter(c => c.orderCount === 0).length,
      occasional: customers.filter(c => c.orderCount >= 1 && c.orderCount <= 5).length,
      regular: customers.filter(c => c.orderCount >= 6 && c.orderCount <= 20).length,
      loyal: customers.filter(c => c.orderCount > 20).length
    };

    // Top customers by spending
    const topCustomers = customers
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 20);

    // Customer acquisition trends (new customers by month)
    const acquisitionByMonth = customers.reduce((acc, customer) => {
      const month = customer.createdAt.toISOString().slice(0, 7); // YYYY-MM
      acc[month] = (acc[month] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Repeat purchase rate
    const repeatCustomers = customers.filter(c => c.orderCount > 1).length;
    const repeatPurchaseRate = activeCustomers > 0 ? (repeatCustomers / activeCustomers) * 100 : 0;

    res.status(200).json({
      status: 'success',
      data: {
        summary: {
          totalCustomers,
          activeCustomers,
          totalCustomerSpent,
          averageCustomerValue,
          repeatPurchaseRate
        },
        customerSegments,
        topCustomers,
        acquisitionByMonth
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getStaffPerformanceReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const { startDate, endDate, storeId } = req.query;

    // Only admins and managers can view staff performance
    if (![UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER].includes(user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    // Build query based on user role
    let whereClause: any = {};
    
    if (user.role === UserRole.SUPER_ADMIN) {
      whereClause = {};
    } else if (user.role === UserRole.ADMIN) {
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

    const staff = await userRepository.find({
      where: whereClause,
      relations: ['tenant']
    });

    // Get orders for staff performance analysis
    let orderWhereClause = { ...whereClause };

    if (startDate && endDate) {
      orderWhereClause.createdAt = {
        $gte: new Date(startDate as string),
        $lte: new Date(endDate as string)
      } as any;
    }

    const orders = await orderRepository.find({
      where: orderWhereClause
    });

    // Calculate staff performance metrics
    const staffPerformance = staff.map(staffMember => {
      const staffOrders = orders.filter(order => 
        order.metadata?.staffId === staffMember.id
      );

      const totalSales = staffOrders.reduce((sum, order) => sum + order.total, 0);
      const totalOrders = staffOrders.length;
      const averageOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

      return {
        id: staffMember.id,
        name: staffMember.name,
        email: staffMember.email,
        role: staffMember.role,
        totalSales,
        totalOrders,
        averageOrderValue,
        lastLogin: staffMember.lastLogin
      };
    });

    // Sort by total sales
    staffPerformance.sort((a, b) => b.totalSales - a.totalSales);

    res.status(200).json({
      status: 'success',
      data: {
        summary: {
          totalStaff: staff.length,
          activeStaff: staffPerformance.filter(s => s.totalOrders > 0).length
        },
        staffPerformance
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getFinancialReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const { startDate, endDate, storeId } = req.query;

    // Build query based on user role
    let whereClause: any = {};
    
    if (user.role === UserRole.SUPER_ADMIN) {
      whereClause = {};
    } else if (user.role === UserRole.ADMIN) {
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

    if (startDate && endDate) {
      whereClause.createdAt = {
        $gte: new Date(startDate as string),
        $lte: new Date(endDate as string)
      } as any;
    }

    const orders = await orderRepository.find({
      where: whereClause,
      relations: ['store']
    });

    // Calculate financial metrics
    const grossRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const discounts = orders.reduce((sum, order) => sum + order.discount, 0);
    const taxes = orders.reduce((sum, order) => sum + order.tax, 0);
    const netRevenue = grossRevenue - discounts - taxes;

    // Calculate cost of goods sold
    const costOfGoodsSold = orders.reduce((sum, order) => {
      return sum + order.items.reduce((itemSum, item) => itemSum + (item.cost || 0) * item.quantity, 0);
    }, 0);

    const grossProfit = netRevenue - costOfGoodsSold;
    const grossMargin = netRevenue > 0 ? (grossProfit / netRevenue) * 100 : 0;

    // Payment method breakdown
    const paymentMethods = orders.reduce((acc, order) => {
      order.payments?.forEach(payment => {
        if (!acc[payment.method]) {
          acc[payment.method] = 0;
        }
        acc[payment.method] += payment.amount;
      });
      return acc;
    }, {} as Record<string, number>);

    // Daily financial summary
    const dailyFinancials = orders.reduce((acc, order) => {
      const date = order.createdAt.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = { revenue: 0, discounts: 0, taxes: 0, orders: 0 };
      }
      acc[date].revenue += order.total;
      acc[date].discounts += order.discount;
      acc[date].taxes += order.tax;
      acc[date].orders += 1;
      return acc;
    }, {} as Record<string, { revenue: number; discounts: number; taxes: number; orders: number }>);

    res.status(200).json({
      status: 'success',
      data: {
        summary: {
          grossRevenue,
          discounts,
          taxes,
          netRevenue,
          costOfGoodsSold,
          grossProfit,
          grossMargin,
          totalOrders: orders.length
        },
        paymentMethods,
        dailyFinancials
      }
    });
  } catch (error) {
    next(error);
  }
};
