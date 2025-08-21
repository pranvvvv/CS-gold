-- Create stock_movements table for inventory tracking
CREATE TABLE IF NOT EXISTS public.stock_movements (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    movement_type VARCHAR(20) NOT NULL CHECK (movement_type IN ('in', 'out', 'adjustment')),
    quantity NUMERIC(10,3) NOT NULL,
    reference_type VARCHAR(50), -- 'sale', 'purchase', 'adjustment', 'return', etc.
    reference_id INTEGER, -- ID of the related invoice, purchase order, etc.
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_stock_movements_product_id ON public.stock_movements(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_created_at ON public.stock_movements(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_stock_movements_type ON public.stock_movements(movement_type);

-- Enable RLS
ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;

-- Create policy for public access (since we removed authentication)
CREATE POLICY "Allow all operations on stock_movements" ON public.stock_movements
    FOR ALL USING (true) WITH CHECK (true);

-- Add some sample stock movements for testing
INSERT INTO public.stock_movements (product_id, movement_type, quantity, reference_type, notes) VALUES
    (1, 'in', 50.000, 'purchase', 'Initial stock purchase'),
    (2, 'in', 25.000, 'purchase', 'Gold rings restocked'),
    (3, 'in', 30.000, 'purchase', 'Silver chains added'),
    (1, 'out', 5.000, 'sale', 'Sold to customer'),
    (2, 'out', 2.000, 'sale', 'Wedding ring sale'),
    (1, 'adjustment', -1.000, 'adjustment', 'Inventory correction');

-- Add min_stock_level column to products table if it doesn't exist
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS min_stock_level NUMERIC(10,3) DEFAULT 10.000;

-- Update existing products with min stock levels
UPDATE public.products SET min_stock_level = 10.000 WHERE min_stock_level IS NULL;
