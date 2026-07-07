import { Router } from 'express';
import {
  getProducts,
  getProductById,
  getCategories,
} from '../controllers/productController.js';

const router = Router();

// GET /api/products — list products with filtering, sorting, pagination
router.get('/', getProducts);

// GET /api/products/categories — list all categories (MUST be before /:id)
router.get('/categories', getCategories);

// GET /api/products/:id — get a single product
router.get('/:id', getProductById);

export default router;
