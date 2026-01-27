import { Router } from 'express';
import { body } from 'express-validator';
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock,
  getLowStockProducts
} from '../controllers/productController';
import { protect, restrictTo } from '../middleware/auth';

const router = Router();

// All product routes require authentication
router.use(protect);

// GET /api/products - Get all products (filtered by user permissions)
router.get('/', getAllProducts);

// GET /api/products/low-stock - Get low stock and out of stock products
router.get('/low-stock', getLowStockProducts);

// GET /api/products/:id - Get product by ID
router.get('/:id', getProductById);

// POST /api/products - Create new product (requires product management permission)
router.post('/', [
  restrictTo('super_admin', 'tenant_admin', 'manager', 'staff'),
  body('name').notEmpty().withMessage('Product name is required'),
  body('sku').notEmpty().withMessage('SKU is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be non-negative'),
  body('cost').optional().isFloat({ min: 0 }).withMessage('Cost must be non-negative'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be non-negative'),
  body('minStock').optional().isInt({ min: 0 }).withMessage('Min stock must be non-negative'),
  body('description').optional().notEmpty().withMessage('Description cannot be empty'),
  body('barcode').optional().notEmpty().withMessage('Barcode cannot be empty'),
  body('image').optional().isURL().withMessage('Image must be a valid URL')
], createProduct);

// PUT /api/products/:id - Update product (requires product management permission)
router.put('/:id', [
  restrictTo('super_admin', 'tenant_admin', 'manager', 'staff'),
  body('name').optional().notEmpty().withMessage('Product name cannot be empty'),
  body('sku').optional().notEmpty().withMessage('SKU cannot be empty'),
  body('category').optional().notEmpty().withMessage('Category cannot be empty'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be non-negative'),
  body('cost').optional().isFloat({ min: 0 }).withMessage('Cost must be non-negative'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be non-negative'),
  body('minStock').optional().isInt({ min: 0 }).withMessage('Min stock must be non-negative'),
  body('description').optional().notEmpty().withMessage('Description cannot be empty'),
  body('barcode').optional().notEmpty().withMessage('Barcode cannot be empty'),
  body('image').optional().isURL().withMessage('Image must be a valid URL')
], updateProduct);

// PATCH /api/products/:id/stock - Update product stock
router.patch('/:id/stock', [
  restrictTo('super_admin', 'tenant_admin', 'manager', 'staff'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be non-negative'),
  body('operation').isIn(['set', 'add', 'subtract']).withMessage('Operation must be set, add, or subtract')
], updateStock);

// DELETE /api/products/:id - Delete product (requires product management permission)
router.delete('/:id', [
  restrictTo('super_admin', 'tenant_admin', 'manager')
], deleteProduct);

export default router;
