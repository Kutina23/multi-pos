import { Request, Response, NextFunction } from 'express';
import { Store, StoreType, StoreStatus } from '../entities/Store';
import { User } from '../entities/User';
import { AppDataSource } from '../config/database';

const storeRepository = AppDataSource.getRepository(Store);
const userRepository = AppDataSource.getRepository(User);

export const getAllStores = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    
    // Build query based on user role
    let whereClause: any = {};
    
    if (user.role === 'super_admin') {
      // Super admin can see all stores
      whereClause = {};
    } else {
      // Tenant admin and staff can only see their tenant's stores
      whereClause = { tenantId: user.tenantId };
    }

    const stores = await storeRepository.find({
      where: whereClause,
      relations: ['tenant', 'managerUser'],
      order: { createdAt: 'DESC' }
    });

    res.status(200).json({
      status: 'success',
      data: stores
    });
  } catch (error) {
    next(error);
  }
};

export const getStoreById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const store = await storeRepository.findOne({
      where: { id: id as string },
      relations: ['tenant', 'managerUser']
    });

    if (!store) {
      return res.status(404).json({
        status: 'error',
        message: 'Store not found'
      });
    }

    // Check access permissions
    if (user.role !== 'super_admin' && store.tenantId !== user.tenantId) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    res.status(200).json({
      status: 'success',
      data: store
    });
  } catch (error) {
    next(error);
  }
};

export const createStore = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const {
      name,
      type,
      address,
      contact,
      currency,
      timezone,
      manager,
      openHours,
      settings
    } = req.body;

    // Check store limit for tenant admins
    if (user.role === 'tenant_admin') {
      const currentStoreCount = await storeRepository.count({
        where: { tenantId: user.tenantId }
      });
      
      // For demo, limit to 5 stores per tenant
      const maxStoresPerTenant = 5;
      if (currentStoreCount >= maxStoresPerTenant) {
        return res.status(400).json({
          status: 'error',
          message: `Store limit reached (${maxStoresPerTenant} stores)`
        });
      }
    }

    // Create new store
    const store = new Store();
    store.name = name;
    store.type = type as StoreType;
    store.tenantId = user.role === 'super_admin' ? req.body.tenantId : user.tenantId;
    store.address = address;
    store.contact = contact;
    store.currency = currency || 'USD';
    store.timezone = timezone || 'UTC';
    store.manager = manager;
    store.openHours = openHours || {
      monday: '9:00 AM - 5:00 PM',
      tuesday: '9:00 AM - 5:00 PM',
      wednesday: '9:00 AM - 5:00 PM',
      thursday: '9:00 AM - 5:00 PM',
      friday: '9:00 AM - 5:00 PM',
      saturday: 'Closed',
      sunday: 'Closed'
    };
    store.settings = settings || {
      enableOnlineOrders: false,
      enableDelivery: false,
      enablePickup: false,
      taxRate: 0,
      deliveryFee: 0
    };

    await storeRepository.save(store);

    res.status(201).json({
      status: 'success',
      data: store
    });
  } catch (error) {
    next(error);
  }
};

export const updateStore = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;
    const updates = req.body;

    const store = await storeRepository.findOne({ where: { id: id as string } });
    if (!store) {
      return res.status(404).json({
        status: 'error',
        message: 'Store not found'
      });
    }

    // Check access permissions
    if (user.role !== 'super_admin' && store.tenantId !== user.tenantId) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    // Update store fields
    Object.assign(store, updates);
    await storeRepository.save(store);

    res.status(200).json({
      status: 'success',
      data: store
    });
  } catch (error) {
    next(error);
  }
};

export const deleteStore = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const store = await storeRepository.findOne({ where: { id: id as string } });
    if (!store) {
      return res.status(404).json({
        status: 'error',
        message: 'Store not found'
      });
    }

    // Check access permissions
    if (user.role !== 'super_admin' && store.tenantId !== user.tenantId) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    await storeRepository.remove(store);

    res.status(200).json({
      status: 'success',
      message: 'Store deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const getStoreStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const store = await storeRepository.findOne({ where: { id: id as string } });
    if (!store) {
      return res.status(404).json({
        status: 'error',
        message: 'Store not found'
      });
    }

    // Check access permissions
    if (user.role !== 'super_admin' && store.tenantId !== user.tenantId) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    // Get store statistics
    const staffCount = await userRepository.count({ where: { storeId: id as string } });
    
    // In a real implementation, you would also get:
    // - Product count
    // - Order count
    // - Revenue data
    // - Customer count

    const stats = {
      staffCount,
      productCount: 0, // TODO: Implement when product entity is ready
      orderCount: 0, // TODO: Implement when order entity is ready
      totalRevenue: 0, // TODO: Implement from order data
      customerCount: 0 // TODO: Implement when customer entity is ready
    };

    res.status(200).json({
      status: 'success',
      data: stats
    });
  } catch (error) {
    next(error);
  }
};
