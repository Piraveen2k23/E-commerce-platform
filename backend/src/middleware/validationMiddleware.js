/**
 * Validates the request body for order creation.
 * Checks items array and shipping object for completeness and format.
 */
export const validateOrder = (req, res, next) => {
  const { items, shipping } = req.body;

  // --- Validate items ---
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation error: items must be a non-empty array',
    });
  }

  for (let i = 0; i < items.length; i++) {
    const item = items[i];

    if (!item.product_id || typeof item.product_id !== 'string') {
      return res.status(400).json({
        success: false,
        message: `Validation error: items[${i}].product_id must be a non-empty string`,
      });
    }

    if (
      !Number.isInteger(item.quantity) ||
      item.quantity <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: `Validation error: items[${i}].quantity must be a positive integer`,
      });
    }
  }

  // --- Validate shipping ---
  if (!shipping || typeof shipping !== 'object') {
    return res.status(400).json({
      success: false,
      message: 'Validation error: shipping must be an object',
    });
  }

  const requiredShippingFields = [
    'name',
    'email',
    'phone',
    'address',
    'city',
    'postal_code',
    'country',
  ];

  for (const field of requiredShippingFields) {
    if (
      !shipping[field] ||
      typeof shipping[field] !== 'string' ||
      shipping[field].trim().length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: `Validation error: shipping.${field} is required and must be a non-empty string`,
      });
    }
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(shipping.email)) {
    return res.status(400).json({
      success: false,
      message: 'Validation error: shipping.email must be a valid email address',
    });
  }

  next();
};

/**
 * Validates the request body for profile updates.
 * Lightweight — only checks that a body exists.
 */
export const validateProfileUpdate = (req, res, next) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation error: request body cannot be empty',
    });
  }

  next();
};
