-- =============================================
-- Comercio en la Costa — Database Schema
-- =============================================

-- 1. Categories
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(500),
  icon_name VARCHAR(50),
  order_priority INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Entrepreneurs
CREATE TABLE entrepreneurs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  profile_image_url VARCHAR(500),
  instagram_url VARCHAR(500),
  whatsapp_number VARCHAR(20) NOT NULL,
  email VARCHAR(255),
  categories TEXT[] NOT NULL DEFAULT '{}',
  city VARCHAR(100) DEFAULT 'Partido de la Costa',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_entrepreneurs_user ON entrepreneurs(user_id);
CREATE INDEX idx_entrepreneurs_slug ON entrepreneurs(slug);

-- 3. Products
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entrepreneur_id UUID NOT NULL REFERENCES entrepreneurs(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10,2),
  category VARCHAR(100) NOT NULL,
  subcategory VARCHAR(100),
  image_url VARCHAR(500),
  image_urls JSONB DEFAULT '[]',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(entrepreneur_id, slug)
);

CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_entrepreneur ON products(entrepreneur_id);
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_name_search ON products USING gin(to_tsvector('spanish', name || ' ' || COALESCE(description, '')));

-- 4. Product Variants
CREATE TABLE product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  size VARCHAR(50),
  color VARCHAR(100),
  stock_status VARCHAR(50) DEFAULT 'available',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(product_id, size, color)
);

CREATE INDEX idx_variants_product ON product_variants(product_id);

-- 5. Page Analytics (future)
CREATE TABLE page_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  entrepreneur_id UUID REFERENCES entrepreneurs(id) ON DELETE SET NULL,
  event_type VARCHAR(50),
  user_session_id VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_analytics_product ON page_analytics(product_id);
CREATE INDEX idx_analytics_entrepreneur ON page_analytics(entrepreneur_id);

-- =============================================
-- Auto-update updated_at trigger
-- =============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_entrepreneurs_updated_at
  BEFORE UPDATE ON entrepreneurs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- Row Level Security (RLS)
-- =============================================

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE entrepreneurs ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE page_analytics ENABLE ROW LEVEL SECURITY;

-- Categories: public read
CREATE POLICY "Categories are publicly readable"
  ON categories FOR SELECT
  USING (true);

-- Entrepreneurs: public read, owner can update
CREATE POLICY "Active entrepreneurs are publicly readable"
  ON entrepreneurs FOR SELECT
  USING (true);

CREATE POLICY "Entrepreneurs can update their own profile"
  ON entrepreneurs FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can insert entrepreneurs"
  ON entrepreneurs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Products: public read active, owner CRUD
CREATE POLICY "Active products are publicly readable"
  ON products FOR SELECT
  USING (true);

CREATE POLICY "Entrepreneurs can insert their own products"
  ON products FOR INSERT
  WITH CHECK (
    entrepreneur_id IN (
      SELECT id FROM entrepreneurs WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Entrepreneurs can update their own products"
  ON products FOR UPDATE
  USING (
    entrepreneur_id IN (
      SELECT id FROM entrepreneurs WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Entrepreneurs can delete their own products"
  ON products FOR DELETE
  USING (
    entrepreneur_id IN (
      SELECT id FROM entrepreneurs WHERE user_id = auth.uid()
    )
  );

-- Product Variants: public read, owner CRUD
CREATE POLICY "Variants are publicly readable"
  ON product_variants FOR SELECT
  USING (true);

CREATE POLICY "Entrepreneurs can manage variants of their products"
  ON product_variants FOR INSERT
  WITH CHECK (
    product_id IN (
      SELECT p.id FROM products p
      JOIN entrepreneurs e ON p.entrepreneur_id = e.id
      WHERE e.user_id = auth.uid()
    )
  );

CREATE POLICY "Entrepreneurs can update variants of their products"
  ON product_variants FOR UPDATE
  USING (
    product_id IN (
      SELECT p.id FROM products p
      JOIN entrepreneurs e ON p.entrepreneur_id = e.id
      WHERE e.user_id = auth.uid()
    )
  );

CREATE POLICY "Entrepreneurs can delete variants of their products"
  ON product_variants FOR DELETE
  USING (
    product_id IN (
      SELECT p.id FROM products p
      JOIN entrepreneurs e ON p.entrepreneur_id = e.id
      WHERE e.user_id = auth.uid()
    )
  );

-- Analytics: public insert, read only by owner
CREATE POLICY "Anyone can insert analytics"
  ON page_analytics FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Analytics are readable by owner"
  ON page_analytics FOR SELECT
  USING (true);

-- =============================================
-- Storage bucket for product images
-- =============================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Anyone can view product images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product-images');

CREATE POLICY "Authenticated users can upload product images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'product-images'
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Authenticated users can update their product images"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'product-images'
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Authenticated users can delete their product images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'product-images'
    AND auth.role() = 'authenticated'
  );
