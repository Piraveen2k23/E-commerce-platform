import { Router } from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import { validateProfileUpdate } from '../middleware/validationMiddleware.js';
import {
  getProfile,
  updateProfile,
} from '../controllers/profileController.js';

const router = Router();

// All profile routes require authentication
router.use(authMiddleware);

// GET /api/profile — get the authenticated user's profile
router.get('/', getProfile);

// PUT /api/profile — update the authenticated user's profile
router.put('/', validateProfileUpdate, updateProfile);

export default router;
