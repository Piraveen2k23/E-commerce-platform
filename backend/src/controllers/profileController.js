import { supabaseAdmin } from '../config/supabase.js';

/**
 * GET /api/profile
 * Retrieves the authenticated user's profile.
 */
export const getProfile = async (req, res, next) => {
  try {
    const { data: profile, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', req.user.id)
      .single();

    if (error || !profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }

    res.json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/profile
 * Updates the authenticated user's profile.
 * Only whitelisted fields are accepted to prevent mass-assignment.
 */
export const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      'full_name',
      'phone',
      'address',
      'city',
      'postal_code',
      'country',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields provided for update',
      });
    }

    const { data: updatedProfile, error } = await supabaseAdmin
      .from('profiles')
      .update(updates)
      .eq('id', req.user.id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    res.json({
      success: true,
      data: updatedProfile,
      message: 'Profile updated successfully',
    });
  } catch (error) {
    next(error);
  }
};
