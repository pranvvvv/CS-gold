-- Gold Shop Management System Database Schema (No Authentication)

-- Removed auth.users dependency and simplified users table
-- Users table (standalone, no auth dependency)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'staff' CHECK (role IN ('admin', 'manager', 'staff')),
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Customers table
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  address TEXT,
  gst_number TEXT,
  created_by UUID REFERENCES public.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Product categories
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Products/Items table
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category_id UUID REFERENCES public.categories(id),
  hsn_code TEXT,
  unit TEXT NOT NULL DEFAULT 'grams',
  current_stock DECIMAL(10,3) DEFAULT 0,
  min_stock_level DECIMAL(10,3) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Invoices table
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number TEXT NOT NULL UNIQUE,
  customer_id UUID REFERENCES public.customers(id),
  invoice_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE,
  subtotal DECIMAL(12,2) NOT NULL DEFAULT 0,
  discount_amount DECIMAL(12,2) DEFAULT 0,
  cgst_amount DECIMAL(12,2) DEFAULT 0,
  sgst_amount DECIMAL(12,2) DEFAULT 0,
  igst_amount DECIMAL(12,2) DEFAULT 0,
  total_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'partial', 'paid')),
  notes TEXT,
  created_by UUID REFERENCES public.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Invoice items table
CREATE TABLE IF NOT EXISTS public.invoice_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID REFERENCES public.invoices(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id),
  description TEXT NOT NULL,
  quantity DECIMAL(10,3) NOT NULL,
  unit TEXT NOT NULL DEFAULT 'grams',
  purity DECIMAL(5,2), -- For gold purity (e.g., 22.00 for 22K)
  gross_weight DECIMAL(10,3),
  net_weight DECIMAL(10,3),
  wastage_percentage DECIMAL(5,2) DEFAULT 0,
  wastage_weight DECIMAL(10,3) DEFAULT 0,
  making_charges DECIMAL(10,2) DEFAULT 0,
  rate_per_unit DECIMAL(10,2) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  hsn_code TEXT,
  tax_rate DECIMAL(5,2) DEFAULT 0,
  tax_amount DECIMAL(12,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Stock movements table
CREATE TABLE IF NOT EXISTS public.stock_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES public.products(id),
  movement_type TEXT NOT NULL CHECK (movement_type IN ('in', 'out', 'adjustment')),
  quantity DECIMAL(10,3) NOT NULL,
  reference_type TEXT, -- 'invoice', 'purchase', 'adjustment'
  reference_id UUID,
  notes TEXT,
  created_by UUID REFERENCES public.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payments table
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID REFERENCES public.invoices(id),
  amount DECIMAL(12,2) NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('cash', 'card', 'upi', 'bank_transfer', 'cheque')),
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  reference_number TEXT,
  notes TEXT,
  created_by UUID REFERENCES public.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security with public access policies
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table (public access)
CREATE POLICY "users_select_all" ON public.users FOR SELECT USING (true);
CREATE POLICY "users_insert_all" ON public.users FOR INSERT WITH CHECK (true);
CREATE POLICY "users_update_all" ON public.users FOR UPDATE USING (true);

-- RLS Policies for customers (public access)
CREATE POLICY "customers_select_all" ON public.customers FOR SELECT USING (true);
CREATE POLICY "customers_insert_all" ON public.customers FOR INSERT WITH CHECK (true);
CREATE POLICY "customers_update_all" ON public.customers FOR UPDATE USING (true);
CREATE POLICY "customers_delete_all" ON public.customers FOR DELETE USING (true);

-- RLS Policies for categories (public access)
CREATE POLICY "categories_select_all" ON public.categories FOR SELECT USING (true);
CREATE POLICY "categories_insert_all" ON public.categories FOR INSERT WITH CHECK (true);
CREATE POLICY "categories_update_all" ON public.categories FOR UPDATE USING (true);

-- RLS Policies for products (public access)
CREATE POLICY "products_select_all" ON public.products FOR SELECT USING (true);
CREATE POLICY "products_insert_all" ON public.products FOR INSERT WITH CHECK (true);
CREATE POLICY "products_update_all" ON public.products FOR UPDATE USING (true);

-- RLS Policies for invoices (public access)
CREATE POLICY "invoices_select_all" ON public.invoices FOR SELECT USING (true);
CREATE POLICY "invoices_insert_all" ON public.invoices FOR INSERT WITH CHECK (true);
CREATE POLICY "invoices_update_all" ON public.invoices FOR UPDATE USING (true);

-- RLS Policies for invoice_items (public access)
CREATE POLICY "invoice_items_select_all" ON public.invoice_items FOR SELECT USING (true);
CREATE POLICY "invoice_items_insert_all" ON public.invoice_items FOR INSERT WITH CHECK (true);
CREATE POLICY "invoice_items_update_all" ON public.invoice_items FOR UPDATE USING (true);
CREATE POLICY "invoice_items_delete_all" ON public.invoice_items FOR DELETE USING (true);

-- RLS Policies for stock_movements (public access)
CREATE POLICY "stock_movements_select_all" ON public.stock_movements FOR SELECT USING (true);
CREATE POLICY "stock_movements_insert_all" ON public.stock_movements FOR INSERT WITH CHECK (true);

-- RLS Policies for payments (public access)
CREATE POLICY "payments_select_all" ON public.payments FOR SELECT USING (true);
CREATE POLICY "payments_insert_all" ON public.payments FOR INSERT WITH CHECK (true);
CREATE POLICY "payments_update_all" ON public.payments FOR UPDATE USING (true);

-- Insert a default user since we don't have auth
INSERT INTO public.users (name, role, phone) VALUES 
  ('Shop Admin', 'admin', '+1234567890')
ON CONFLICT DO NOTHING;
