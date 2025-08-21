-- Add GST-specific columns to invoices table for proper tax compliance
ALTER TABLE public.invoices 
ADD COLUMN IF NOT EXISTS cgst_amount DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS sgst_amount DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS igst_amount DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS notes TEXT;

-- Add missing columns to invoice_items table
ALTER TABLE public.invoice_items 
ADD COLUMN IF NOT EXISTS description TEXT,
ADD COLUMN IF NOT EXISTS unit VARCHAR(20) DEFAULT 'grams',
ADD COLUMN IF NOT EXISTS purity DECIMAL(5,2),
ADD COLUMN IF NOT EXISTS gross_weight DECIMAL(10,3),
ADD COLUMN IF NOT EXISTS wastage_weight DECIMAL(10,3),
ADD COLUMN IF NOT EXISTS making_charges DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS hsn_code VARCHAR(20),
ADD COLUMN IF NOT EXISTS tax_rate DECIMAL(5,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS tax_amount DECIMAL(10,2) DEFAULT 0;

-- Update existing tax_amount to be sum of cgst + sgst + igst for consistency
UPDATE public.invoices 
SET cgst_amount = tax_amount / 2,
    sgst_amount = tax_amount / 2,
    igst_amount = 0
WHERE cgst_amount IS NULL;

COMMENT ON COLUMN public.invoices.cgst_amount IS 'Central GST amount';
COMMENT ON COLUMN public.invoices.sgst_amount IS 'State GST amount';  
COMMENT ON COLUMN public.invoices.igst_amount IS 'Integrated GST amount';
