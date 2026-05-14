-- =============================================
-- Comercio en la Costa — Seed Data
-- =============================================
-- Run this AFTER schema.sql to populate with demo data.
-- These are the same data from the mock store, adapted for Supabase.

-- 1. Categories
INSERT INTO categories (id, name, slug, description, icon_name, order_priority) VALUES
  (gen_random_uuid(), 'Ropa', 'ropa', 'Remeras, pantalones, camperas y más', 'Shirt', 1),
  (gen_random_uuid(), 'Calzado', 'calzado', 'Zapatillas, sandalias, ojotas', 'Footprints', 2),
  (gen_random_uuid(), 'Accesorios', 'accesorios', 'Mochilas, sombreros, accesorios de playa', 'ShoppingBag', 3),
  (gen_random_uuid(), 'Hogar', 'hogar', 'Decoración y objetos para tu casa', 'Home', 4),
  (gen_random_uuid(), 'Gastronomía', 'gastronomia', 'Productos artesanales de la costa', 'UtensilsCrossed', 5),
  (gen_random_uuid(), 'Servicios', 'servicios', 'Tatuajes, peluquería, fotografía y más', 'Sparkles', 6)
ON CONFLICT (slug) DO NOTHING;

-- 2. Entrepreneurs (without user_id — users are created via Supabase Auth)
-- You can link them later by updating user_id after creating auth users.

INSERT INTO entrepreneurs (id, name, slug, description, profile_image_url, instagram_url, whatsapp_number, email, categories, city, is_active) VALUES
  ('a1b2c3d4-1111-1111-1111-111111111111', 'Coastal Vibes', 'coastal-vibes',
   'Remeras, mochilas y accesorios pensados para el verano de la Costa. Diseño propio y producción local.',
   'https://picsum.photos/seed/coastalvibes-profile/400/400',
   'https://instagram.com/coastalvibes', '+5492257412345', 'hola@coastalvibes.ar',
   ARRAY['ropa', 'accesorios'], 'Mar de Ajó', true),

  ('a1b2c3d4-2222-2222-2222-222222222222', 'Arena y Sol', 'arena-y-sol',
   'Indumentaria femenina inspirada en los colores del mar. Vestidos, salidas de baño y accesorios.',
   'https://picsum.photos/seed/arenaysol-profile/400/400',
   'https://instagram.com/arenaysol.ar', '+5492257423456', 'ventas@arenaysol.ar',
   ARRAY['ropa', 'accesorios'], 'San Bernardo', true),

  ('a1b2c3d4-3333-3333-3333-333333333333', 'Pez Luna', 'pez-luna',
   'Bijouterie y accesorios artesanales hechos con materiales de la costa. Cada pieza es única.',
   'https://picsum.photos/seed/pezluna-profile/400/400',
   'https://instagram.com/pezluna.bijou', '+5492257434567', 'pezluna@gmail.com',
   ARRAY['accesorios'], 'Santa Teresita', true),

  ('a1b2c3d4-4444-4444-4444-444444444444', 'Marea Baja', 'marea-baja',
   'Indumentaria urbana con onda costera. Buzos, camperas y remeras estampadas.',
   'https://picsum.photos/seed/mareabaja-profile/400/400',
   'https://instagram.com/mareabaja.cl', '+5492257445678', 'tomas@mareabaja.com.ar',
   ARRAY['ropa'], 'Mar de Ajó', true),

  ('a1b2c3d4-5555-5555-5555-555555555555', 'Bahía del Sol', 'bahia-del-sol',
   'Sandalias, ojotas y zapatillas urbanas. Lo más cómodo para caminar por la costa.',
   'https://picsum.photos/seed/bahiadelsol-profile/400/400',
   'https://instagram.com/bahiadelsol', '+5492257456789', 'info@bahiadelsol.com.ar',
   ARRAY['calzado'], 'Las Toninas', true),

  ('a1b2c3d4-6666-6666-6666-666666666666', 'Faro Norte', 'faro-norte',
   'Cervezas artesanales hechas en la costa. Probá nuestras variedades de temporada.',
   'https://picsum.photos/seed/faronorte-profile/400/400',
   'https://instagram.com/faronorte.beer', '+5492257467890', 'pablo@faronorte.beer',
   ARRAY['gastronomia'], 'San Clemente del Tuyú', true),

  ('a1b2c3d4-7777-7777-7777-777777777777', 'Deco Mar', 'deco-mar',
   'Velas aromáticas, cuadros y objetos decorativos hechos a mano con esencia marina.',
   'https://picsum.photos/seed/decomar-profile/400/400',
   'https://instagram.com/decomar.deco', '+5492257478901', 'decomar.contacto@gmail.com',
   ARRAY['hogar'], 'Mar del Tuyú', true),

  ('a1b2c3d4-8888-8888-8888-888888888888', 'Coqueta Atelier', 'coqueta-atelier',
   'Indumentaria femenina, pijamas y ropa interior con diseños suaves y delicados.',
   'https://picsum.photos/seed/coqueta-profile/400/400',
   'https://instagram.com/coqueta.atelier', '+5492257489012', 'hola@coquetaatelier.com',
   ARRAY['ropa'], 'San Bernardo', true)
ON CONFLICT (slug) DO NOTHING;

-- 3. Products (sample — 12 products across entrepreneurs)

INSERT INTO products (id, entrepreneur_id, name, slug, description, price, category, subcategory, image_url, is_active) VALUES
  -- Coastal Vibes
  (gen_random_uuid(), 'a1b2c3d4-1111-1111-1111-111111111111',
   'Remera Rayada Manga Corta', 'remera-rayada-manga-corta',
   'Remera de algodón 100% con rayas náuticas. Calce relajado, ideal para días de costa.',
   18900, 'ropa', 'remeras', 'https://picsum.photos/seed/cv-rayada-1/800/800', true),

  (gen_random_uuid(), 'a1b2c3d4-1111-1111-1111-111111111111',
   'Buzo Costa Oversize', 'buzo-costa-oversize',
   'Buzo oversize en frisa de invierno con bordado en pecho. Calce holgado.',
   32500, 'ropa', 'camperas', 'https://picsum.photos/seed/cv-buzo-1/800/800', true),

  (gen_random_uuid(), 'a1b2c3d4-1111-1111-1111-111111111111',
   'Mochila Reciclada Olas', 'mochila-reciclada-olas',
   'Mochila hecha con telas recicladas, estampa exclusiva. Bolsillo interno con cierre.',
   24500, 'accesorios', 'mochilas', 'https://picsum.photos/seed/cv-mochila-1/800/800', true),

  -- Arena y Sol
  (gen_random_uuid(), 'a1b2c3d4-2222-2222-2222-222222222222',
   'Vestido Largo Estampado', 'vestido-largo-estampado',
   'Vestido largo en viscosa con estampa de palmeras. Calce con caída suave.',
   36900, 'ropa', 'vestidos', 'https://picsum.photos/seed/as-vestido-1/800/800', true),

  (gen_random_uuid(), 'a1b2c3d4-2222-2222-2222-222222222222',
   'Sombrero de Paja Ala Ancha', 'sombrero-paja-ala-ancha',
   'Sombrero de paja natural con ala ancha. Lazo intercambiable.',
   14900, 'accesorios', 'sombreros', 'https://picsum.photos/seed/as-sombrero-1/800/800', true),

  -- Pez Luna
  (gen_random_uuid(), 'a1b2c3d4-3333-3333-3333-333333333333',
   'Aros Caracol Plata', 'aros-caracol-plata',
   'Aros artesanales en plata 925 con detalle de caracol marino.',
   9800, 'accesorios', NULL, 'https://picsum.photos/seed/pl-aros-1/800/800', true),

  -- Marea Baja
  (gen_random_uuid(), 'a1b2c3d4-4444-4444-4444-444444444444',
   'Buzo Frisa Olas', 'buzo-frisa-olas',
   'Buzo de frisa con estampa de olas. Capucha forrada y bolsillo canguro.',
   29800, 'ropa', 'camperas', 'https://picsum.photos/seed/mb-buzo-1/800/800', true),

  (gen_random_uuid(), 'a1b2c3d4-4444-4444-4444-444444444444',
   'Remera Logo Bordado', 'remera-logo-bordado',
   'Remera oversize con logo bordado en pecho. Algodón peinado.',
   16500, 'ropa', 'remeras', 'https://picsum.photos/seed/mb-rem-1/800/800', true),

  -- Bahía del Sol
  (gen_random_uuid(), 'a1b2c3d4-5555-5555-5555-555555555555',
   'Sandalias Cuero Trenzado', 'sandalias-cuero-trenzado',
   'Sandalias de cuero natural trenzado a mano. Suela de goma.',
   22500, 'calzado', 'sandalias', 'https://picsum.photos/seed/bs-sand-1/800/800', true),

  -- Faro Norte
  (gen_random_uuid(), 'a1b2c3d4-6666-6666-6666-666666666666',
   'Pack Cervezas IPA x6', 'pack-cervezas-ipa-x6',
   'Seis botellas de IPA artesanal de 500ml. Tueste medio y lúpulo cítrico.',
   18000, 'gastronomia', 'cervezas', 'https://picsum.photos/seed/fn-ipa-1/800/800', true),

  -- Deco Mar
  (gen_random_uuid(), 'a1b2c3d4-7777-7777-7777-777777777777',
   'Set Velas Aromaticas Mar', 'set-velas-aromaticas-mar',
   'Set de 3 velas aromáticas con esencias marinas: brisa, sal y algas.',
   8900, 'hogar', NULL, 'https://picsum.photos/seed/dm-velas-1/800/800', true),

  -- Coqueta Atelier
  (gen_random_uuid(), 'a1b2c3d4-8888-8888-8888-888888888888',
   'Pijama Set Algodón', 'pijama-set-algodon',
   'Set de pijama de algodón: remera manga corta y short. Estampa exclusiva.',
   21500, 'ropa', NULL, 'https://picsum.photos/seed/cq-pijama-1/800/800', true)
ON CONFLICT (entrepreneur_id, slug) DO NOTHING;

-- 4. Add some variants for the first few products
-- (We need to get the product IDs first)

DO $$
DECLARE
  p_id UUID;
BEGIN
  -- Get first product (Remera Rayada)
  SELECT id INTO p_id FROM products WHERE slug = 'remera-rayada-manga-corta' LIMIT 1;
  IF p_id IS NOT NULL THEN
    INSERT INTO product_variants (product_id, size, color, stock_status) VALUES
      (p_id, 'S', 'Azul', 'available'),
      (p_id, 'M', 'Azul', 'available'),
      (p_id, 'L', 'Azul', 'low'),
      (p_id, 'XL', 'Azul', 'out_of_stock'),
      (p_id, 'S', 'Blanco', 'available'),
      (p_id, 'M', 'Blanco', 'available')
    ON CONFLICT (product_id, size, color) DO NOTHING;
  END IF;

  -- Vestido Largo Estampado
  SELECT id INTO p_id FROM products WHERE slug = 'vestido-largo-estampado' LIMIT 1;
  IF p_id IS NOT NULL THEN
    INSERT INTO product_variants (product_id, size, color, stock_status) VALUES
      (p_id, 'S', 'Verde', 'available'),
      (p_id, 'M', 'Verde', 'available'),
      (p_id, 'L', 'Verde', 'low'),
      (p_id, 'S', 'Coral', 'available')
    ON CONFLICT (product_id, size, color) DO NOTHING;
  END IF;

  -- Sandalias Cuero Trenzado
  SELECT id INTO p_id FROM products WHERE slug = 'sandalias-cuero-trenzado' LIMIT 1;
  IF p_id IS NOT NULL THEN
    INSERT INTO product_variants (product_id, size, color, stock_status) VALUES
      (p_id, '36', 'Suela', 'available'),
      (p_id, '37', 'Suela', 'available'),
      (p_id, '38', 'Suela', 'low'),
      (p_id, '39', 'Suela', 'out_of_stock'),
      (p_id, '40', 'Suela', 'available')
    ON CONFLICT (product_id, size, color) DO NOTHING;
  END IF;
END $$;
