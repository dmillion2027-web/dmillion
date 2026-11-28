-- Add shipping_fee column to products table
-- Run this in Supabase SQL Editor

ALTER TABLE products 
ADD COLUMN shipping_fee DECIMAL(10, 2) DEFAULT 0.00;

-- Add comment to explain the column
COMMENT ON COLUMN products.shipping_fee IS 'Shipping fee in CAD for this product';

-- Verify the column was added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'products' 
AND column_name = 'shipping_fee';
