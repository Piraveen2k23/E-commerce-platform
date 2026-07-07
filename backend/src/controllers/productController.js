import { supabaseAdmin } from '../config/supabase.js';

/**
 * GET /api/products
 * Fetches products with filtering, search, sorting, and pagination.
 */
export const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      availability,
      sort,
      page = '1',
      limit = '12',
    } = req.query;

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 12;

    // If filtering by category name, resolve to category_id first
    let categoryId = null;
    if (category) {
      const { data: categoryData } = await supabaseAdmin
        .from('categories')
        .select('id')
        .ilike('name', category)
        .single();

      if (categoryData) {
        categoryId = categoryData.id;
      } else {
        // Category not found — return empty result set
        return res.json({
          success: true,
          data: {
            products: [],
            total: 0,
            page: pageNum,
            limit: limitNum,
            totalPages: 0,
          },
        });
      }
    }

    // Build the query
    let query = supabaseAdmin
      .from('products')
      .select('*, categories(name)', { count: 'exact' });

    // Search filter
    if (search) {
      query = query.or(
        `name.ilike.%${search}%,description.ilike.%${search}%`
      );
    }

    // Category filter
    if (categoryId) {
      query = query.eq('category_id', categoryId);
    }

    // Price filters
    if (minPrice) {
      query = query.gte('price', parseFloat(minPrice));
    }
    if (maxPrice) {
      query = query.lte('price', parseFloat(maxPrice));
    }

    // Availability filter
    if (availability === 'in_stock') {
      query = query.gt('stock_quantity', 0);
    } else if (availability === 'out_of_stock') {
      query = query.eq('stock_quantity', 0);
    }

    // Sorting
    switch (sort) {
      case 'price_asc':
        query = query.order('price', { ascending: true });
        break;
      case 'price_desc':
        query = query.order('price', { ascending: false });
        break;
      case 'name_asc':
        query = query.order('name', { ascending: true });
        break;
      case 'name_desc':
        query = query.order('name', { ascending: false });
        break;
      case 'newest':
      default:
        query = query.order('created_at', { ascending: false });
        break;
    }

    // Pagination
    const from = (pageNum - 1) * limitNum;
    const to = pageNum * limitNum - 1;
    query = query.range(from, to);

    const { data, count, error } = await query;

    if (error) {
      throw error;
    }

    res.json({
      success: true,
      data: {
        products: data,
        total: count,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(count / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/products/:id
 * Fetches a single product by its UUID.
 */
export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate UUID format
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID format',
      });
    }

    const { data: product, error } = await supabaseAdmin
      .from('products')
      .select('*, categories(name)')
      .eq('id', id)
      .single();

    if (error || !product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/products/categories
 * Fetches all product categories, ordered by name.
 */
export const getCategories = async (req, res, next) => {
  try {
    const { data: categories, error } = await supabaseAdmin
      .from('categories')
      .select('*')
      .order('name');

    if (error) {
      throw error;
    }

    res.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};
