import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import routes
import productRoutes from './routes/productRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import orderRoutes from './routes/orderRoutes.js';

// Import error handler
import errorMiddleware from './middleware/errorMiddleware.js';

// Create Express application
const app = express();

// --- Middleware ---

// CORS configuration
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Parse JSON request bodies
app.use(express.json());

// --- Routes ---

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'ShopNova API is running',
  });
});

// API routes
app.use('/api/products', productRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/orders', orderRoutes);

// --- Error handling (MUST be last) ---
app.use(errorMiddleware);

export default app;
