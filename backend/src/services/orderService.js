import { supabaseAdmin } from '../config/supabase.js';

/**
 * Creates an order by invoking the Supabase `create_order` RPC function.
 * The RPC handles stock validation, price calculation, and transactional inserts.
 *
 * @param {string} userId - The authenticated user's UUID.
 * @param {Array}  items  - Array of { product_id, quantity } objects.
 * @param {Object} shipping - Shipping details object.
 * @returns {Object} The created order data (JSONB from the RPC).
 */
export const createOrder = async (userId, items, shipping) => {
  const { data, error } = await supabaseAdmin.rpc('create_order', {
    p_user_id: userId,
    p_items: items,
    p_shipping: shipping,
  });

  if (error) {
    const err = new Error(error.message);

    if (error.message.includes('Insufficient stock')) {
      err.statusCode = 409;
    } else if (error.message.includes('Product not found')) {
      err.statusCode = 404;
    } else {
      err.statusCode = 400;
    }

    throw err;
  }

  return data;
};
