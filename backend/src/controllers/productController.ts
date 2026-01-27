import { Request, Response, NextFunction } from 'express';
import { Product, ProductStatus } from '../entities/Product';
import { AppDataSource } from '../config/database';

const productRepository = AppDataSource.getRepository(Product);

export const getAllProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const { category, status, search } = req.query;
    
    // Build query based on user role and filters
    let whereClause: any = {};
    
    if (user.role === 'super_admin') {
      // Super admin can see all products
      whereClause = {};
    } else {
      // Tenant users can only see their tenant's products
      whereClause = { tenantId: user.tenantId };
    }

    // Add filters
    if (category && category !== 'all') {
      whereClause.category = category;
    }
    if (status && status !== 'all') {
      whereClause.status = status;
    }
    if (search) {
      whereClause.name = { $like: `%${search}%` } as any;
    }

    const products = await productRepository.find({
      where: whereClause,
      relations: ['tenant', 'store'],
      order: { createdAt: 'DESC' }
    });

    res.status(200).json({
      status: 'success',
      data: products
    });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const product = await productRepository.findOne({
      where: { id: id as string },
      relations: ['tenant', 'store']
    });

    if (!product) {
      return res.status(404).json({
        status: 'error',
        message: 'Product not found'
      });
    }

    // Check access permissions
    if (user.role !== 'super_admin' && product.tenantId !== user.tenantId) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    res.status(200).json({
      status: 'success',
      data: product
    });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const {
      name,
      sku,
      category,
      price,
      cost,
      stock,
      minStock,
      description,
      barcode,
      image,
      variants,
      attributes,
      storeId
    } = req.body;

    // Check if SKU already exists within the tenant
    const existingProduct = await productRepository.findOne({
      where: { 
        sku, 
        tenantId: user.role === 'super_admin' ? req.body.tenantId : user.tenantId 
      }
    });

    if (existingProduct) {
      return res.status(400).json({
        status: 'error',
        message: 'SKU already exists within your tenant'
      });
    }

    // Create new product
    const product = new Product();
    product.name = name;
    product.sku = sku;
    product.category = category;
    product.price = price;
    product.cost = cost || 0;
    product.stock = stock || 0;
    product.minStock = minStock || 0;
    product.description = description;
    product.barcode = barcode;
    product.image = image;
    product.variants = variants;
    product.attributes = attributes;
    product.tenantId = user.role === 'super_admin' ? req.body.tenantId : user.tenantId;
    product.storeId = storeId || null;

    await productRepository.save(product);

    res.status(201).json({
      status: 'success',
      data: product
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;
    const updates = req.body;

    const product = await productRepository.findOne({ where: { id: id as string } });
    if (!product) {
      return res.status(404).json({
        status: 'error',
        message: 'Product not found'
      });
    }

    // Check access permissions
    if (user.role !== 'super_admin' && product.tenantId !== user.tenantId) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    // Update product fields
    Object.assign(product, updates);
    await productRepository.save(product);

    res.status(200).json({
      status: 'success',
      data: product
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;

    const product = await productRepository.findOne({ where: { id: id as string } });
    if (!product) {
      return res.status(404).json({
        status: 'error',
        message: 'Product not found'
      });
    }

    // Check access permissions
    if (user.role !== 'super_admin' && product.tenantId !== user.tenantId) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    await productRepository.remove(product);

    res.status(200).json({
      status: 'success',
      message: 'Product deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const updateStock = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const user = (req as any).user;
    const { stock, operation } = req.body; // operation: 'set', 'add', 'subtract'

    const product = await productRepository.findOne({ where: { id: id as string } });
    if (!product) {
      return res.status(404).json({
        status: 'error',
        message: 'Product not found'
      });
    }

    // Check access permissions
    if (user.role !== 'super_admin' && product.tenantId !== user.tenantId) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    // Update stock based on operation
    switch (operation) {
      case 'set':
        product.stock = stock;
        break;
      case 'add':
        product.stock += stock;
        break;
      case 'subtract':
        product.stock = Math.max(0, product.stock - stock);
        break;
      default:
        return res.status(400).json({
          status: 'error',
          message: 'Invalid operation. Use set, add, or subtract'
        });
    }

    await productRepository.save(product);

    res.status(200).json({
      status: 'success',
      data: {
        productId: product.id,
        sku: product.sku,
        name: product.name,
        currentStock: product.stock,
        minStock: product.minStock,
        lowStock: product.stock <= product.minStock
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getLowStockProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    
    let whereClause: any = {
      stock: 0 // Out of stock
    };

    if (user.role !== 'super_admin') {
      whereClause.tenantId = user.tenantId;
    }

    // Get out of stock products
    const outOfStockProducts = await productRepository.find({
      where: whereClause,
      relations: ['tenant', 'store']
    });

    // Get low stock products
    whereClause.stock = { $lte: 0 } as any;
    delete whereClause.stock;
    const lowStockProducts = await productRepository
      .createQueryBuilder('product')
      .where(`product.tenantId ${user.role === 'super_admin' ? 'IS NOT NULL' : '= :tenantId'}`, 
        user.role === 'super_admin' ? {} : { tenantId: user.tenantId })
      .andWhere('product.stock <= product.minStock')
      .andWhere('product.stock > 0')
      .leftJoinAndSelect('product.tenant', 'tenant')
      .leftJoinAndSelect('product.store', 'store')
      .getMany();

    res.status(200).json({
      status: 'success',
      data: {
        outOfStock: outOfStockProducts,
        lowStock: lowStockProducts
      }
    });
  } catch (error) {
    next(error);
  }
};
