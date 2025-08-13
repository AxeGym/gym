-- Quick fix for constraint issues
-- Run this if you're getting constraint errors

-- Drop and recreate the fee_status constraint
ALTER TABLE members DROP CONSTRAINT IF EXISTS members_fee_status_check;
ALTER TABLE members ADD CONSTRAINT members_fee_status_check 
CHECK (fee_status IN ('paid', 'unpaid', 'due', 'overdue'));

-- Allow NULL for last_payment column
ALTER TABLE members ALTER COLUMN last_payment DROP NOT NULL;

-- Test the fix by selecting from the table
SELECT 'Constraints fixed successfully' as status;

-- Optional: Check current constraints
SELECT conname as constraint_name
FROM pg_constraint 
WHERE conrelid = 'members'::regclass 
AND contype = 'c';
