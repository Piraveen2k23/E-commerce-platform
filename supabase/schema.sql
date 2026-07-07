-- =============================================
-- ShopNova E-Commerce Database Schema
-- Run this in the Supabase SQL Editor
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- TABLES
-- =============================================

-- Categories
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Products
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  image_url TEXT,
  rating DECIMAL(2,1) CHECK (rating >= 0 AND rating <= 5),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User Profiles (linked to auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(50),
  address TEXT,
  city VARCHAR(100),
  postal_code VARCHAR(20),
  country VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Orders
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status VARCHAR(50) NOT NULL DEFAULT 'Pending'
    CHECK (status IN ('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled')),
  total_amount DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  shipping_name VARCHAR(255),
  shipping_email VARCHAR(255),
  shipping_phone VARCHAR(50),
  shipping_address TEXT,
  shipping_city VARCHAR(100),
  shipping_postal_code VARCHAR(20),
  shipping_country VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Order Items (stores price at time of purchase)
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  product_name VARCHAR(255) NOT NULL,
  product_image_url TEXT,
  price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  subtotal DECIMAL(10,2) NOT NULL CHECK (subtotal >= 0),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- INDEXES
-- =============================================

CREATE INDEX idx_products_name ON products(name);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_price ON products(price);
CREATE INDEX idx_products_created_at ON products(created_at DESC);
CREATE INDEX idx_products_stock ON products(stock_quantity);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);

-- =============================================
-- FUNCTIONS & TRIGGERS
-- =============================================

-- Auto-update updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Auto-create profile when a new user signs up
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- =============================================
-- ATOMIC ORDER CREATION (RPC Function)
-- Called from the backend via supabase.rpc('create_order', {...})
-- Runs in a single transaction: validates stock, creates order + items, decrements stock
-- =============================================

CREATE OR REPLACE FUNCTION create_order(
  p_user_id UUID,
  p_items JSONB,
  p_shipping JSONB
) RETURNS JSONB AS $$
DECLARE
  v_order_id UUID;
  v_total DECIMAL := 0;
  v_item JSONB;
  v_product RECORD;
  v_subtotal DECIMAL;
  v_quantity INTEGER;
BEGIN
  -- Validate items array
  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Order must contain at least one item';
  END IF;

  -- Generate order ID
  v_order_id := uuid_generate_v4();

  -- Create order with placeholder total
  INSERT INTO orders (
    id, user_id, status, total_amount,
    shipping_name, shipping_email, shipping_phone,
    shipping_address, shipping_city, shipping_postal_code, shipping_country
  ) VALUES (
    v_order_id, p_user_id, 'Pending', 0,
    p_shipping->>'name',
    p_shipping->>'email',
    p_shipping->>'phone',
    p_shipping->>'address',
    p_shipping->>'city',
    p_shipping->>'postal_code',
    p_shipping->>'country'
  );

  -- Process each item
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_quantity := (v_item->>'quantity')::INTEGER;

    -- Validate quantity
    IF v_quantity IS NULL OR v_quantity <= 0 THEN
      RAISE EXCEPTION 'Quantity must be a positive integer';
    END IF;

    -- Lock and fetch product row
    SELECT * INTO v_product
    FROM products
    WHERE id = (v_item->>'product_id')::UUID
    FOR UPDATE;

    -- Product existence check
    IF v_product IS NULL THEN
      RAISE EXCEPTION 'Product not found: %', v_item->>'product_id';
    END IF;

    -- Stock check
    IF v_product.stock_quantity < v_quantity THEN
      RAISE EXCEPTION 'Insufficient stock for product: %. Available: %, Requested: %',
        v_product.name, v_product.stock_quantity, v_quantity;
    END IF;

    -- Calculate subtotal using DB price (never trust frontend)
    v_subtotal := v_product.price * v_quantity;
    v_total := v_total + v_subtotal;

    -- Create order item with price snapshot
    INSERT INTO order_items (
      id, order_id, product_id, product_name,
      product_image_url, price, quantity, subtotal
    ) VALUES (
      uuid_generate_v4(),
      v_order_id,
      v_product.id,
      v_product.name,
      v_product.image_url,
      v_product.price,
      v_quantity,
      v_subtotal
    );

    -- Decrement stock
    UPDATE products
    SET stock_quantity = stock_quantity - v_quantity
    WHERE id = v_product.id;
  END LOOP;

  -- Update order with calculated total
  UPDATE orders SET total_amount = v_total WHERE id = v_order_id;

  -- Return order info
  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'total_amount', v_total,
    'status', 'Pending',
    'created_at', NOW()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Categories: publicly readable
CREATE POLICY "Categories are publicly readable"
  ON categories FOR SELECT
  USING (true);

-- Products: publicly readable
CREATE POLICY "Products are publicly readable"
  ON products FOR SELECT
  USING (true);

-- Profiles: users read/update own profile only
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Orders: users read own orders only, insert own orders only
CREATE POLICY "Users can read own orders"
  ON orders FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own orders"
  ON orders FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Order Items: users can read items belonging to their orders
CREATE POLICY "Users can read own order items"
  ON order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

-- =============================================
-- SEED DATA
-- =============================================

-- Categories
INSERT INTO categories (id, name, description) VALUES
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Electronics', 'Gadgets, devices, and tech accessories'),
  ('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'Clothing', 'Apparel, fashion, and wearables'),
  ('c3d4e5f6-a7b8-9012-cdef-123456789012', 'Home & Living', 'Furniture, decor, and household essentials'),
  ('d4e5f6a7-b8c9-0123-defa-234567890123', 'Sports', 'Athletic gear, fitness, and outdoor equipment'),
  ('e5f6a7b8-c9d0-1234-efab-345678901234', 'Books', 'Fiction, non-fiction, and educational material');

-- Products (18 realistic products across all categories)
INSERT INTO products (name, description, price, stock_quantity, category_id, image_url, rating) VALUES
  (
    'Wireless Noise-Cancelling Headphones',
    'Premium over-ear headphones with active noise cancellation, 30-hour battery life, and crystal-clear audio. Perfect for music lovers and frequent travelers.',
    299.99, 45,
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
    4.7
  ),
  (
    'Smart Watch Pro',
    'Advanced smartwatch with health monitoring, GPS tracking, water resistance, and a stunning AMOLED display. Stay connected on the go.',
    449.99, 30,
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
    4.5
  ),
  (
    'Bluetooth Portable Speaker',
    'Compact waterproof speaker with 360-degree sound, 12-hour battery, and deep bass. Take your music anywhere.',
    79.99, 120,
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=400&fit=crop',
    4.3
  ),
  (
    '4K Ultra HD Monitor',
    'Professional 27-inch 4K IPS display with HDR support, USB-C connectivity, and factory-calibrated colors for creative professionals.',
    599.99, 20,
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&h=400&fit=crop',
    4.8
  ),
  (
    'Mechanical Gaming Keyboard',
    'RGB backlit mechanical keyboard with Cherry MX switches, programmable macros, and aircraft-grade aluminum frame.',
    149.99, 65,
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'https://images.unsplash.com/photo-1541140532154-b024d7b73882?w=400&h=400&fit=crop',
    4.6
  ),
  (
    'Wireless Gaming Mouse',
    'Ultra-lightweight wireless gaming mouse with 25K DPI sensor, 70-hour battery, and ergonomic design for competitive gaming.',
    69.99, 80,
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop',
    4.4
  ),
  (
    'Premium Cotton T-Shirt',
    'Ultra-soft 100% organic cotton t-shirt with a modern relaxed fit. Sustainably sourced and available in multiple colors.',
    29.99, 200,
    'b2c3d4e5-f6a7-8901-bcde-f12345678901',
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop',
    4.2
  ),
  (
    'Slim Fit Denim Jeans',
    'Classic slim-fit jeans crafted from premium stretch denim. Comfortable all-day wear with a timeless silhouette.',
    59.99, 150,
    'b2c3d4e5-f6a7-8901-bcde-f12345678901',
    'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&h=400&fit=crop',
    4.1
  ),
  (
    'Classic Leather Jacket',
    'Genuine leather jacket with a modern cut, quilted lining, and antique brass hardware. A wardrobe essential.',
    199.99, 25,
    'b2c3d4e5-f6a7-8901-bcde-f12345678901',
    'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=400&fit=crop',
    4.6
  ),
  (
    'Organic Cotton Hoodie',
    'Cozy heavyweight hoodie made from 100% organic cotton fleece. Features a kangaroo pocket and adjustable drawstring hood.',
    64.99, 90,
    'b2c3d4e5-f6a7-8901-bcde-f12345678901',
    'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=400&fit=crop',
    4.3
  ),
  (
    'Modern Table Lamp',
    'Minimalist desk lamp with adjustable brightness, warm-to-cool color temperature, and wireless phone charging base.',
    49.99, 55,
    'c3d4e5f6-a7b8-9012-cdef-123456789012',
    'https://images.unsplash.com/photo-1507473885765-e6ed057ab6fe?w=400&h=400&fit=crop',
    4.0
  ),
  (
    'Luxury Scented Candle Set',
    'Set of 3 hand-poured soy wax candles in elegant glass jars. Includes Lavender, Vanilla, and Sandalwood scents.',
    34.99, 75,
    'c3d4e5f6-a7b8-9012-cdef-123456789012',
    'https://images.unsplash.com/photo-1602607688066-36fcc5092fca?w=400&h=400&fit=crop',
    4.4
  ),
  (
    'Cozy Throw Blanket',
    'Ultra-soft microfiber throw blanket with a plush sherpa lining. Perfect for chilly evenings on the couch.',
    44.99, 60,
    'c3d4e5f6-a7b8-9012-cdef-123456789012',
    'https://images.unsplash.com/photo-1580301762395-21ce6d555b43?w=400&h=400&fit=crop',
    4.5
  ),
  (
    'Yoga Mat Premium',
    'Professional-grade 6mm yoga mat with alignment lines, non-slip surface, and carrying strap. Eco-friendly TPE material.',
    39.99, 100,
    'd4e5f6a7-b8c9-0123-defa-234567890123',
    'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400&h=400&fit=crop',
    4.3
  ),
  (
    'Running Shoes Ultra',
    'Lightweight performance running shoes with responsive cushioning, breathable mesh upper, and durable rubber outsole.',
    129.99, 40,
    'd4e5f6a7-b8c9-0123-defa-234567890123',
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop',
    4.7
  ),
  (
    'Stainless Steel Water Bottle',
    'Double-walled vacuum insulated bottle that keeps drinks cold for 24 hours or hot for 12. BPA-free, 750ml capacity.',
    24.99, 180,
    'd4e5f6a7-b8c9-0123-defa-234567890123',
    'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&h=400&fit=crop',
    4.5
  ),
  (
    'The Art of Programming',
    'Comprehensive guide to modern software engineering practices, design patterns, and clean code principles. 500+ pages of expert knowledge.',
    44.99, 35,
    'e5f6a7b8-c9d0-1234-efab-345678901234',
    'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400&h=400&fit=crop',
    4.8
  ),
  (
    'Mindful Living Guide',
    'A beautifully illustrated guide to mindfulness, meditation, and intentional living. Includes guided exercises and journal prompts.',
    19.99, 0,
    'e5f6a7b8-c9d0-1234-efab-345678901234',
    'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=400&fit=crop',
    4.1
  );
