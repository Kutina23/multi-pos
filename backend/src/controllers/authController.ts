import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User, UserRole } from '../entities/User';
import { Tenant } from '../entities/Tenant';
import { AppDataSource } from '../config/database';
import bcrypt from 'bcryptjs';

interface LoginRequest {
  email: string;
  password: string;
  tenantId?: string;
}

interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  tenantId?: string;
  role?: string;
}

const userRepository = AppDataSource.getRepository(User);
const tenantRepository = AppDataSource.getRepository(Tenant);

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, tenantId }: LoginRequest = req.body;

    // Find user with tenant
    const user = await userRepository.findOne({
      where: { email, isActive: true },
      relations: ['tenant']
    });

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password'
      });
    }

    // For tenant-specific users, verify tenant access
    if (user.role !== 'super_admin' && user.tenantId) {
      if (tenantId && user.tenantId !== tenantId) {
        return res.status(403).json({
          status: 'error',
          message: 'Access denied for this tenant'
        });
      }
    }

    // Create JWT token with tenant context
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId,
        storeId: user.storeId
      },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } as jwt.SignOptions
    );

    // Update last login
    user.lastLogin = new Date();
    await userRepository.save(user);

    res.status(200).json({
      status: 'success',
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          tenantId: user.tenantId,
          storeId: user.storeId,
          tenant: user.tenant
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password, tenantId, role = 'user' }: RegisterRequest = req.body;

    // Check if user already exists
    const existingUser = await userRepository.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        status: 'error',
        message: 'User with this email already exists'
      });
    }

    // Verify tenant exists if provided
    if (tenantId && role !== 'super_admin') {
      const tenant = await tenantRepository.findOne({ where: { id: tenantId, isActive: true } });
      if (!tenant) {
        return res.status(400).json({
          status: 'error',
          message: 'Invalid tenant'
        });
      }
    }

    // Create new user
    const user = new User();
    user.name = name;
    user.email = email;
    user.password = password; // Will be hashed by the @BeforeInsert hook
    user.role = role as UserRole;
    user.tenantId = role === 'super_admin' ? null : (tenantId || null);

    await userRepository.save(user);

    // Create token
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId
      },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } as jwt.SignOptions
    );

    res.status(201).json({
      status: 'success',
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          tenantId: user.tenantId
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email } = req.body;

    const user = await userRepository.findOne({ where: { email, isActive: true } });
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    // Generate reset token
    const resetToken = user.createPasswordResetToken();
    await userRepository.save(user);

    // In production, send email with reset token
    // For now, just return the token (for development)
    res.status(200).json({
      status: 'success',
      message: 'Password reset token sent',
      data: {
        resetToken // Remove this in production
      }
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token, newPassword } = req.body;

    // Hash the token to compare with stored token
    const hashedToken = require('crypto')
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const user = await userRepository.findOne({
      where: {
        passwordResetToken: hashedToken,
        passwordResetExpires: { $gt: new Date() } as any
      }
    });

    if (!user) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid or expired reset token'
      });
    }

    // Update password
    user.password = newPassword;
    user.passwordResetToken = null;
    user.passwordResetExpires = null;
    user.passwordChangedAt = new Date();

    await userRepository.save(user);

    res.status(200).json({
      status: 'success',
      message: 'Password reset successful'
    });
  } catch (error) {
    next(error);
  }
};

export const updatePassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = (req as any).user.id;

    const user = await userRepository.findOne({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    // Verify current password
    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({
        status: 'error',
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.password = newPassword;
    user.passwordChangedAt = new Date();
    await userRepository.save(user);

    res.status(200).json({
      status: 'success',
      message: 'Password updated successfully'
    });
  } catch (error) {
    next(error);
  }
};
