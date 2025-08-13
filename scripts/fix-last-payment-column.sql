-- Migration script to fix the last_payment column constraint
-- Run this if you already have the members table created

-- Remove NOT NULL constraint from last_payment column
ALTER TABLE members ALTER COLUMN last_payment DROP NOT NULL;

-- Verify the change
SELECT column_name, is_nullable, data_type 
FROM information_schema.columns 
WHERE table_name = 'members' AND column_name = 'last_payment';
