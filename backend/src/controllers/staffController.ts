import { Request, Response, NextFunction } from 'express';
import { User, UserRole } from '../entities/User';
import { Store } from '../entities/Store';
import { AppDataSource } from '../config/database';

const userRepository = AppDataSource.getRepository(User);
const storeRepository = AppDataSource.getRepository(Store);

export const getAllStaff = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const { role, storeId, status } = req.query;

    // Build query based on user role
    let whereClause: any = {};
    
    if (user.role === UserRole.SUPER_ADMIN) {
      // Super admin can see all staff
      whereClause = {};
    } else if (user.role === UserRole.ADMIN) {
      // Tenant admin can see all tenant staff
      whereClause = { tenantId: user.tenantId };
    } else {
      // Managers can only see staff from their store
      whereClause = { 
        tenantId: user.tenantId,
        storeId: user.storeId 
      };
    }

    // Add filters
    if (role && role !== 'all') {
      whereClause.role = role;
    }
    if (storeId && storeId !== 'all') {
      whereClause.storeId = storeId;
    }
    if (status === 'active') {
      whereClause.isActive = true;
    } else if (status === 'inactive') {
      whereClause.isActive = false;
    }

    const staff = await userRepository.find({
      where: whereClause,
      relations: ['tenant', 'store'],
      order: { createdAt: 'DESC' }
    });

    // Remove sensitive information
    const sanitizedStaff = staff.map(member => ({
      id: member.id,
      name: member.name,
      email: member.email,
      role: member.role,
      tenantId: member.tenantId,
      storeId: member.storeId,
      isActive: member.isActive,
      lastLogin: member.lastLogin,
      createdAt: member.createdAt,
      updatedAt: member.updatedAt
    }));

    res.status(200).json({
      status: 'success',
      data: sanitizedStaff
    });
  } catch (error) {
    next(error);
  }
};

export const getStaffById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const staff = await userRepository.findOne({
      where: { id: id as string },
      relations: ['tenant', 'store']
    });

    if (!staff) {
      return res.status(404).json({
        status: 'error',
        message: 'Staff member not found'
      });
    }

    // Check access permissions
    if (user.role === UserRole.SUPER_ADMIN) {
      // Super admin can access any staff
    } else if (user.role === UserRole.ADMIN) {
      if (staff.tenantId !== user.tenantId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
    } else {
      if (staff.tenantId !== user.tenantId || staff.storeId !== user.storeId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
    }

    // Remove sensitive information
    const sanitizedStaff = {
      id: staff.id,
      name: staff.name,
      email: staff.email,
      role: staff.role,
      tenantId: staff.tenantId,
      storeId: staff.storeId,
      isActive: staff.isActive,
      lastLogin: staff.lastLogin,
      createdAt: staff.createdAt,
      updatedAt: staff.updatedAt
    };

    res.status(200).json({
      status: 'success',
      data: sanitizedStaff
    });
  } catch (error) {
    next(error);
  }
};

export const createStaff = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const {
      name,
      email,
      password,
      role,
      storeId
    } = req.body;

    // Check permissions
    if (![UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.MANAGER].includes(user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    // Check if email already exists within the tenant
    const existingStaff = await userRepository.findOne({
      where: { 
        email, 
        tenantId: user.role === UserRole.SUPER_ADMIN ? req.body.tenantId : user.tenantId 
      }
    });

    if (existingStaff) {
      return res.status(400).json({
        status: 'error',
        message: 'Email already exists within your tenant'
      });
    }

    // Validate role assignment
    if (user.role === UserRole.MANAGER && role === UserRole.SUPER_ADMIN) {
      return res.status(403).json({
        status: 'error',
        message: 'Managers cannot create super admin users'
      });
    }

    if (user.role === UserRole.MANAGER && role === UserRole.ADMIN) {
      return res.status(403).json({
        status: 'error',
        message: 'Managers cannot create admin users'
      });
    }

    // Validate store assignment
    if (user.role === UserRole.MANAGER && storeId !== user.storeId) {
      return res.status(403).json({
        status: 'error',
        message: 'Managers can only assign staff to their own store'
      });
    }

    // Create new staff member
    const staff = new User();
    staff.name = name;
    staff.email = email;
    staff.password = password; // Will be hashed automatically
    staff.role = role as UserRole;
    staff.tenantId = user.role === UserRole.SUPER_ADMIN ? req.body.tenantId : user.tenantId;
    staff.storeId = storeId || (user.role === UserRole.MANAGER ? user.storeId : null);
    staff.isActive = true;

    await userRepository.save(staff);

    // Remove sensitive information
    const sanitizedStaff = {
      id: staff.id,
      name: staff.name,
      email: staff.email,
      role: staff.role,
      tenantId: staff.tenantId,
      storeId: staff.storeId,
      isActive: staff.isActive,
      createdAt: staff.createdAt
    };

    res.status(201).json({
      status: 'success',
      data: sanitizedStaff
    });
  } catch (error) {
    next(error);
  }
};

export const updateStaff = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;
    const updates = req.body;

    const staff = await userRepository.findOne({ where: { id: id as string } });
    if (!staff) {
      return res.status(404).json({
        status: 'error',
        message: 'Staff member not found'
      });
    }

    // Check access permissions
    if (user.role === UserRole.SUPER_ADMIN) {
      // Super admin can update any staff
    } else if (user.role === UserRole.ADMIN) {
      if (staff.tenantId !== user.tenantId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
      // Admin cannot update super admin users
      if (staff.role === UserRole.SUPER_ADMIN) {
        return res.status(403).json({
          status: 'error',
          message: 'Cannot update super admin users'
        });
      }
    } else if (user.role === UserRole.MANAGER) {
      if (staff.tenantId !== user.tenantId || staff.storeId !== user.storeId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
      // Manager cannot update admin or super admin users
      if ([UserRole.SUPER_ADMIN, UserRole.ADMIN].includes(staff.role)) {
        return res.status(403).json({
          status: 'error',
          message: 'Cannot update admin users'
        });
      }
    } else {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    // Validate role changes
    if (updates.role) {
      if (user.role === UserRole.MANAGER && [UserRole.SUPER_ADMIN, UserRole.ADMIN].includes(updates.role)) {
        return res.status(403).json({
          status: 'error',
          message: 'Managers cannot assign admin roles'
        });
      }
    }

    // Prevent users from updating their own role to higher privileges
    if (staff.id === user.id && updates.role && updates.role !== user.role) {
      return res.status(403).json({
        status: 'error',
        message: 'Cannot change your own role'
      });
    }

    // Update staff fields
    Object.assign(staff, updates);
    await userRepository.save(staff);

    // Remove sensitive information
    const sanitizedStaff = {
      id: staff.id,
      name: staff.name,
      email: staff.email,
      role: staff.role,
      tenantId: staff.tenantId,
      storeId: staff.storeId,
      isActive: staff.isActive,
      lastLogin: staff.lastLogin,
      updatedAt: staff.updatedAt
    };

    res.status(200).json({
      status: 'success',
      data: sanitizedStaff
    });
  } catch (error) {
    next(error);
  }
};

export const deleteStaff = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const staff = await userRepository.findOne({ where: { id: id as string } });
    if (!staff) {
      return res.status(404).json({
        status: 'error',
        message: 'Staff member not found'
      });
    }

    // Check access permissions
    if (user.role === UserRole.SUPER_ADMIN) {
      // Super admin can delete any staff except themselves
      if (staff.id === user.id) {
        return res.status(400).json({
          status: 'error',
          message: 'Cannot delete your own account'
        });
      }
    } else if (user.role === UserRole.ADMIN) {
      if (staff.tenantId !== user.tenantId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
      // Admin cannot delete super admin users
      if (staff.role === UserRole.SUPER_ADMIN) {
        return res.status(403).json({
          status: 'error',
          message: 'Cannot delete super admin users'
        });
      }
      // Admin cannot delete themselves
      if (staff.id === user.id) {
        return res.status(400).json({
          status: 'error',
          message: 'Cannot delete your own account'
        });
      }
    } else if (user.role === UserRole.MANAGER) {
      if (staff.tenantId !== user.tenantId || staff.storeId !== user.storeId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
      // Manager cannot delete admin or super admin users
      if ([UserRole.SUPER_ADMIN, UserRole.ADMIN].includes(staff.role)) {
        return res.status(403).json({
          status: 'error',
          message: 'Cannot delete admin users'
        });
      }
      // Manager cannot delete themselves
      if (staff.id === user.id) {
        return res.status(400).json({
          status: 'error',
          message: 'Cannot delete your own account'
        });
      }
    } else {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    await userRepository.remove(staff);

    res.status(200).json({
      status: 'success',
      message: 'Staff member deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const toggleStaffStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const staff = await userRepository.findOne({ where: { id: id as string } });
    if (!staff) {
      return res.status(404).json({
        status: 'error',
        message: 'Staff member not found'
      });
    }

    // Check access permissions (same as update)
    if (user.role === UserRole.SUPER_ADMIN) {
      // Super admin can toggle any staff except themselves
      if (staff.id === user.id) {
        return res.status(400).json({
          status: 'error',
          message: 'Cannot deactivate your own account'
        });
      }
    } else if (user.role === UserRole.ADMIN) {
      if (staff.tenantId !== user.tenantId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
      if (staff.role === UserRole.SUPER_ADMIN) {
        return res.status(403).json({
          status: 'error',
          message: 'Cannot deactivate super admin users'
        });
      }
      if (staff.id === user.id) {
        return res.status(400).json({
          status: 'error',
          message: 'Cannot deactivate your own account'
        });
      }
    } else if (user.role === UserRole.MANAGER) {
      if (staff.tenantId !== user.tenantId || staff.storeId !== user.storeId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
      if ([UserRole.SUPER_ADMIN, UserRole.ADMIN].includes(staff.role)) {
        return res.status(403).json({
          status: 'error',
          message: 'Cannot deactivate admin users'
        });
      }
      if (staff.id === user.id) {
        return res.status(400).json({
          status: 'error',
          message: 'Cannot deactivate your own account'
        });
      }
    } else {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    // Toggle status
    staff.isActive = !staff.isActive;
    await userRepository.save(staff);

    res.status(200).json({
      status: 'success',
      message: `Staff member ${staff.isActive ? 'activated' : 'deactivated'} successfully`,
      data: {
        id: staff.id,
        isActive: staff.isActive
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getStaffPermissions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const staff = await userRepository.findOne({ where: { id: id as string } });
    if (!staff) {
      return res.status(404).json({
        status: 'error',
        message: 'Staff member not found'
      });
    }

    // Check access permissions
    if (user.role === UserRole.SUPER_ADMIN) {
      // Super admin can view any permissions
    } else if (user.role === UserRole.ADMIN) {
      if (staff.tenantId !== user.tenantId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied'
        });
      }
    } else {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    // Define permissions based on role
    const rolePermissions = {
      [UserRole.SUPER_ADMIN]: {
        canManageTenants: true,
        canManageAllStaff: true,
        canManageAllStores: true,
        canViewAllReports: true,
        canManageSystemSettings: true
      },
      [UserRole.ADMIN]: {
        canManageTenants: false,
        canManageTenantStaff: true,
        canManageTenantStores: true,
        canViewTenantReports: true,
        canManageTenantSettings: true
      },
      [UserRole.MANAGER]: {
        canManageStoreStaff: true,
        canManageStoreInventory: true,
        canViewStoreReports: true,
        canProcessRefunds: true,
        canManageStoreSettings: true
      },
      [UserRole.CASHIER]: {
        canProcessSales: true,
        canViewProducts: true,
        canViewCustomers: true,
        canProcessBasicRefunds: true
      },
      [UserRole.ACCOUNTANT]: {
        canViewFinancialReports: true,
        canViewSalesReports: true,
        canExportReports: true,
        canViewCustomerData: true
      },
      [UserRole.USER]: {
        canViewDashboard: true,
        canViewOwnProfile: true
      }
    };

    const permissions = rolePermissions[staff.role] || {};

    res.status(200).json({
      status: 'success',
      data: {
        staffId: staff.id,
        role: staff.role,
        permissions
      }
    });
  } catch (error) {
    next(error);
  }
};
