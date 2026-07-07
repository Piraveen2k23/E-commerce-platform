import { Router } from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import { validateOrder } from '../middleware/validationMiddleware.js';
import {
  createOrder,
  getOrders,
  getOrderById,
} from '../controllers/orderController.js';

const router = Router();

// All order routes require authentication
router.use(authMiddleware);

// POST /api/orders — create a new order
router.post('/', validateOrder, createOrder);

// GET /api/orders — list authenticated user's orders
router.get('/', getOrders);

// GET /api/orders/:id — get a specific order
router.get('/:id', getOrderById);

export default router;
