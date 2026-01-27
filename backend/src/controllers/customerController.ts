import { Request, Response, NextFunction } from 'express';
import { Customer, CustomerStatus } from '../entities/Customer';
import { AppDataSource } from '../config/database';

const customerRepository = AppDataSource.getRepository(Customer);

export const getAllCustomers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const { status, search } = req.query;
    
    // Build query based on user role and filters
    let whereClause: any = {};
    
    if (user.role === 'super_admin') {
      // Super admin can see all customers
      whereClause = {};
    } else {
      // Tenant users can only see their tenant's customers
      whereClause = { tenantId: user.tenantId };
    }

    // Add filters
    if (status && status !== 'all') {
      whereClause.status = status;
    }
    if (search) {
      whereClause.name = { $like: `%${search}%` } as any;
    }

    const customers = await customerRepository.find({
      where: whereClause,
      relations: ['tenant'],
      order: { createdAt: 'DESC' }
    });

    res.status(200).json({
      status: 'success',
      data: customers
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomerById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const customer = await customerRepository.findOne({
      where: { id: id as string },
      relations: ['tenant']
    });

    if (!customer) {
      return res.status(404).json({
        status: 'error',
        message: 'Customer not found'
      });
    }

    // Check access permissions
    if (user.role !== 'super_admin' && customer.tenantId !== user.tenantId) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    res.status(200).json({
      status: 'success',
      data: customer
    });
  } catch (error) {
    next(error);
  }
};

export const createCustomer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const {
      name,
      email,
      phone,
      address,
      loyalty,
      preferences,
      notes,
      tags
    } = req.body;

    // Check if email already exists within the tenant
    if (email) {
      const existingCustomer = await customerRepository.findOne({
        where: { 
          email, 
          tenantId: user.role === 'super_admin' ? req.body.tenantId : user.tenantId 
        }
      });

      if (existingCustomer) {
        return res.status(400).json({
          status: 'error',
          message: 'Customer with this email already exists within your tenant'
        });
      }
    }

    // Create new customer
    const customer = new Customer();
    customer.name = name;
    customer.email = email;
    customer.phone = phone;
    customer.address = address;
    customer.status = CustomerStatus.ACTIVE;
    customer.totalSpent = 0;
    customer.orderCount = 0;
    customer.loyalty = loyalty || {
      points: 0,
      tier: 'Bronze',
      memberSince: new Date()
    };
    customer.preferences = preferences || {
      preferredStore: user.storeId,
      communicationMethod: 'email',
      marketingConsent: false
    };
    customer.notes = notes;
    customer.tags = tags || [];
    customer.tenantId = user.role === 'super_admin' ? req.body.tenantId : user.tenantId;

    await customerRepository.save(customer);

    res.status(201).json({
      status: 'success',
      data: customer
    });
  } catch (error) {
    next(error);
  }
};

export const updateCustomer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;
    const updates = req.body;

    const customer = await customerRepository.findOne({ where: { id: id as string } });
    if (!customer) {
      return res.status(404).json({
        status: 'error',
        message: 'Customer not found'
      });
    }

    // Check access permissions
    if (user.role !== 'super_admin' && customer.tenantId !== user.tenantId) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    // Update customer fields
    Object.assign(customer, updates);
    await customerRepository.save(customer);

    res.status(200).json({
      status: 'success',
      data: customer
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCustomer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const customer = await customerRepository.findOne({ where: { id: id as string } });
    if (!customer) {
      return res.status(404).json({
        status: 'error',
        message: 'Customer not found'
      });
    }

    // Check access permissions
    if (user.role !== 'super_admin' && customer.tenantId !== user.tenantId) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    await customerRepository.remove(customer);

    res.status(200).json({
      status: 'success',
      message: 'Customer deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const updateCustomerLoyalty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;
    const { points, tier } = req.body;

    const customer = await customerRepository.findOne({ where: { id: id as string } });
    if (!customer) {
      return res.status(404).json({
        status: 'error',
        message: 'Customer not found'
      });
    }

    // Check access permissions
    if (user.role !== 'super_admin' && customer.tenantId !== user.tenantId) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    // Update loyalty information
    if (points !== undefined) {
      customer.loyalty = {
        ...customer.loyalty,
        points: customer.loyalty.points + points
      };
    }

    if (tier) {
      customer.loyalty = {
        ...customer.loyalty,
        tier
      };
    }

    await customerRepository.save(customer);

    res.status(200).json({
      status: 'success',
      data: customer
    });
  } catch (error) {
    next(error);
  }
};

export const getTopCustomers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const { limit = 10 } = req.query;

    let whereClause: any = {};
    
    if (user.role !== 'super_admin') {
      whereClause = { tenantId: user.tenantId };
    }

    const customers = await customerRepository.find({
      where: whereClause,
      order: { totalSpent: 'DESC' },
      take: parseInt(limit as string)
    });

    res.status(200).json({
      status: 'success',
      data: customers
    });
  } catch (error) {
    next(error);
  }
};

export const searchCustomers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const { q } = req.query;

    let whereClause: any = {};
    
    if (user.role !== 'super_admin') {
      whereClause = { tenantId: user.tenantId };
    }

    if (q) {
      // Search in name, email, and phone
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
