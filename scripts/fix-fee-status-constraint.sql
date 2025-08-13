-- Migration script to fix existing tables
-- Run this if you already have the members table created

-- Fix last_payment column to allow NULL
ALTER TABLE members ALTER COLUMN last_payment DROP NOT NULL;

-- Fix fee_status constraint
ALTER TABLE members DROP CONSTRAINT IF EXISTS members_fee_status_check;
ALTER TABLE members ADD CONSTRAINT members_fee_status_check 
CHECK (fee_status IN ('paid', 'unpaid', 'due', 'overdue'));

-- Verify the changes (updated for modern PostgreSQL)
SELECT column_name, is_nullable, data_type 
FROM information_schema.columns 
WHERE table_name = 'members' AND column_name = 'last_payment';

-- Check constraint verification (works with all PostgreSQL versions)
SELECT conname, 
       pg_get_constraintdef(oid) as constraint_definition
FROM pg_constraint 
WHERE conrelid = 'members'::regclass 
AND conname = 'members_fee_status_check';
