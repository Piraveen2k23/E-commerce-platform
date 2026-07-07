import { supabaseAdmin } from '../config/supabase.js';
import * as orderService from '../services/orderService.js';

/**
 * POST /api/orders
 * Creates a new order for the authenticated user.
 */
export const createOrder = async (req, res, next) => {
  try {
    const result = await orderService.createOrder(
      req.user.id,
      req.body.items,
      req.body.shipping
    );

    res.status(201).json({
      success: true,
      data: result,
      message: 'Order created successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/orders
 * Fetches all orders for the authenticated user, newest first.
 */
export const getOrders = async (req, res, next) => {
  try {
    const { data: orders, error } = await supabaseAdmin
      .from('orders')
      .select('*, order_items(*)')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    res.json({
      success: true,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/orders/:id
 * Fetches a single order by ID. Only the order owner can view it.
 */
export const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate UUID format
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID format',
      });
    }

    const { data: order, error } = await supabaseAdmin
      .from('orders')
      .select('*, order_items(*)')
      .eq('id', id)
      .single();

    if (error || !order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Authorization check: only the order owner can view their order
    if (order.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You cannot view this order',
      });
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};
