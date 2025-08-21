-- Seed initial data for Gold Shop Management System

-- Insert default categories
INSERT INTO public.categories (name, description) VALUES
  ('Gold Jewelry', 'Gold jewelry items including rings, necklaces, earrings'),
  ('Silver Jewelry', 'Silver jewelry items'),
  ('Diamond Jewelry', 'Diamond and precious stone jewelry'),
  ('Gold Coins', 'Gold coins and bars'),
  ('Raw Materials', 'Raw gold and silver materials')
ON CONFLICT (name) DO NOTHING;

-- Insert sample products
INSERT INTO public.products (name, category_id, hsn_code, unit, current_stock, min_stock_level) 
SELECT 
  'Gold Ring 22K', c.id, '71131910', 'grams', 50.000, 10.000
FROM public.categories c WHERE c.name = 'Gold Jewelry'
ON CONFLICT DO NOTHING;

INSERT INTO public.products (name, category_id, hsn_code, unit, current_stock, min_stock_level) 
SELECT 
  'Gold Necklace 22K', c.id, '71131910', 'grams', 100.000, 20.000
FROM public.categories c WHERE c.name = 'Gold Jewelry'
ON CONFLICT DO NOTHING;

INSERT INTO public.products (name, category_id, hsn_code, unit, current_stock, min_stock_level) 
SELECT 
  'Gold Earrings 22K', c.id, '71131910', 'grams', 30.000, 5.000
FROM public.categories c WHERE c.name = 'Gold Jewelry'
ON CONFLICT DO NOTHING;

INSERT INTO public.products (name, category_id, hsn_code, unit, current_stock, min_stock_level) 
SELECT 
  'Silver Chain', c.id, '71131990', 'grams', 200.000, 50.000
FROM public.categories c WHERE c.name = 'Silver Jewelry'
ON CONFLICT DO NOTHING;

-- Insert sample customers
INSERT INTO public.customers (name, phone, email, address) VALUES
  ('John Doe', '+1234567890', 'john@example.com', '123 Main St, City'),
  ('Jane Smith', '+0987654321', 'jane@example.com', '456 Oak Ave, Town'),
  ('ABC Jewelers', '+1122334455', 'contact@abcjewelers.com', '789 Business District')
ON CONFLICT DO NOTHING;
