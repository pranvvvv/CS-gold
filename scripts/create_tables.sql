-- Create categories table
CREATE TABLE IF NOT EXISTS public.categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create products table
CREATE TABLE IF NOT EXISTS public.products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  category_id INTEGER REFERENCES public.categories(id),
  purity DECIMAL(5,2),
  current_stock DECIMAL(10,3) DEFAULT 0,
  unit VARCHAR(20) DEFAULT 'grams',
  rate_per_unit DECIMAL(10,2),
  making_charge DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create customers table
CREATE TABLE IF NOT EXISTS public.customers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(100),
  address TEXT,
  gst_number VARCHAR(50),
  customer_type VARCHAR(20) DEFAULT 'individual',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create invoices table
CREATE TABLE IF NOT EXISTS public.invoices (
  id SERIAL PRIMARY KEY,
  invoice_number VARCHAR(50) UNIQUE NOT NULL,
  customer_id INTEGER REFERENCES public.customers(id),
  invoice_date DATE DEFAULT CURRENT_DATE,
  subtotal DECIMAL(12,2) DEFAULT 0,
  tax_amount DECIMAL(12,2) DEFAULT 0,
  total_amount DECIMAL(12,2) DEFAULT 0,
  payment_status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create invoice_items table
CREATE TABLE IF NOT EXISTS public.invoice_items (
  id SERIAL PRIMARY KEY,
  invoice_id INTEGER REFERENCES public.invoices(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES public.products(id),
  quantity DECIMAL(10,3) NOT NULL,
  rate DECIMAL(10,2) NOT NULL,
  making_charge DECIMAL(10,2) DEFAULT 0,
  wastage_percentage DECIMAL(5,2) DEFAULT 0,
  wastage_amount DECIMAL(10,3) DEFAULT 0,
  net_weight DECIMAL(10,3),
  amount DECIMAL(12,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create payments table
CREATE TABLE IF NOT EXISTS public.payments (
  id SERIAL PRIMARY KEY,
  invoice_id INTEGER REFERENCES public.invoices(id),
  amount DECIMAL(12,2) NOT NULL,
  payment_method VARCHAR(50) DEFAULT 'cash',
  payment_date DATE DEFAULT CURRENT_DATE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS but allow all operations for now (since no auth)
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- Create policies that allow all operations
CREATE POLICY "Allow all operations on categories" ON public.categories FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on products" ON public.products FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on customers" ON public.customers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on invoices" ON public.invoices FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on invoice_items" ON public.invoice_items FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on payments" ON public.payments FOR ALL USING (true) WITH CHECK (true);

-- Insert sample data
INSERT INTO public.categories (name, description) VALUES 
('Gold Jewelry', 'Gold rings, necklaces, bracelets'),
('Silver Jewelry', 'Silver ornaments and accessories'),
('Diamonds', 'Diamond jewelry and stones'),
('Gemstones', 'Precious and semi-precious stones')
ON CONFLICT DO NOTHING;

INSERT INTO public.products (name, category_id, purity, current_stock, rate_per_unit, making_charge) VALUES 
('Gold Ring 22K', 1, 22.00, 50.500, 6500.00, 500.00),
('Gold Chain 18K', 1, 18.00, 25.750, 5200.00, 800.00),
('Silver Bracelet', 2, 92.50, 100.250, 80.00, 150.00),
('Diamond Earrings', 3, 18.00, 10.000, 8500.00, 1200.00)
ON CONFLICT DO NOTHING;

INSERT INTO public.customers (name, phone, email, customer_type) VALUES 
('John Doe', '+1234567890', 'john@example.com', 'individual'),
('ABC Jewelers', '+1987654321', 'contact@abcjewelers.com', 'business'),
('Jane Smith', '+1122334455', 'jane@example.com', 'individual')
ON CONFLICT DO NOTHING;
