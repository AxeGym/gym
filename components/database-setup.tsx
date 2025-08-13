"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, Database, CheckCircle, Copy, Wrench } from "lucide-react"
import { toast } from "sonner"
import { db } from "@/lib/database"

export function DatabaseSetup() {
  const [testing, setTesting] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState<"unknown" | "connected" | "failed">("unknown")

  const testConnection = async () => {
    setTesting(true)
    const isConnected = await db.testConnection()
    setConnectionStatus(isConnected ? "connected" : "failed")
    setTesting(false)

    if (isConnected) {
      toast.success("Database connection successful!")
    } else {
      toast.error("Database connection failed!")
    }
  }

  const copyCreateSQL = () => {
    const sqlScript = `-- Create members table with correct schema and constraints
CREATE TABLE IF NOT EXISTS members (
  id BIGSERIAL PRIMARY KEY,
  member_id VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(255),
  fee_status VARCHAR(20) NOT NULL DEFAULT 'unpaid' CHECK (fee_status IN ('paid', 'unpaid', 'due', 'overdue')),
  last_payment DATE NULL, -- Allow NULL values
  monthly_amount INTEGER NOT NULL DEFAULT 0,
  join_date DATE NOT NULL DEFAULT CURRENT_DATE,
  fingerprint_data TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create attendance table
CREATE TABLE IF NOT EXISTS attendance (
  id BIGSERIAL PRIMARY KEY,
  member_id VARCHAR(50) NOT NULL,
  member_name VARCHAR(255) NOT NULL,
  check_in TIME NOT NULL,
  check_out TIME,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create gym_settings table
CREATE TABLE IF NOT EXISTS gym_settings (
  id BIGSERIAL PRIMARY KEY,
  gym_name VARCHAR(255) NOT NULL DEFAULT 'AXE Gym and Fitness',
  gym_address TEXT,
  gym_phone VARCHAR(20),
  gym_email VARCHAR(255),
  currency VARCHAR(10) NOT NULL DEFAULT 'PKR',
  timezone VARCHAR(50) NOT NULL DEFAULT 'Asia/Karachi',
  default_membership_fee INTEGER NOT NULL DEFAULT 5000,
  overdue_grace_period INTEGER NOT NULL DEFAULT 7,
  auto_reminders BOOLEAN NOT NULL DEFAULT true,
  reminder_days INTEGER NOT NULL DEFAULT 3,
  whatsapp_enabled BOOLEAN NOT NULL DEFAULT false,
  whatsapp_api_key TEXT,
  email_notifications BOOLEAN NOT NULL DEFAULT true,
  sms_notifications BOOLEAN NOT NULL DEFAULT false,
  fingerprint_required BOOLEAN NOT NULL DEFAULT true,
  backup_frequency VARCHAR(20) NOT NULL DEFAULT 'daily',
  data_retention INTEGER NOT NULL DEFAULT 365,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_members_member_id ON members(member_id);
CREATE INDEX IF NOT EXISTS idx_members_fee_status ON members(fee_status);
CREATE INDEX IF NOT EXISTS idx_members_is_active ON members(is_active);
CREATE INDEX IF NOT EXISTS idx_attendance_member_id ON attendance(member_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
DROP TRIGGER IF EXISTS update_members_updated_at ON members;
CREATE TRIGGER update_members_updated_at
    BEFORE UPDATE ON members
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_gym_settings_updated_at ON gym_settings;
CREATE TRIGGER update_gym_settings_updated_at
    BEFORE UPDATE ON gym_settings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Insert default settings
INSERT INTO gym_settings (gym_name, currency, default_membership_fee)
SELECT 'AXE Gym and Fitness', 'PKR', 5000
WHERE NOT EXISTS (SELECT 1 FROM gym_settings);`

    navigator.clipboard.writeText(sqlScript)
    toast.success("Create tables SQL script copied to clipboard!")
  }

  const copyMigrationSQL = () => {
    const migrationScript = `-- Migration script to fix existing tables
-- Run this if you already have the members table created

-- Fix last_payment column to allow NULL
ALTER TABLE members ALTER COLUMN last_payment DROP NOT NULL;

-- Fix fee_status constraint
ALTER TABLE members DROP CONSTRAINT IF EXISTS members_fee_status_check;
ALTER TABLE members ADD CONSTRAINT members_fee_status_check 
CHECK (fee_status IN ('paid', 'unpaid', 'due', 'overdue'));

-- Verify the changes
SELECT column_name, is_nullable, data_type 
FROM information_schema.columns 
WHERE table_name = 'members' AND column_name = 'last_payment';

-- Check constraint verification (works with all PostgreSQL versions)
SELECT conname, 
       pg_get_constraintdef(oid) as constraint_definition
FROM pg_constraint 
WHERE conrelid = 'members'::regclass 
AND conname = 'members_fee_status_check';`

    navigator.clipboard.writeText(migrationScript)
    toast.success("Migration SQL script copied to clipboard!")
  }

  const copyQuickFixSQL = () => {
    const quickFixScript = `-- Quick fix for constraint issues
-- Run this if you're getting constraint errors

-- Drop and recreate the constraint
ALTER TABLE members DROP CONSTRAINT IF EXISTS members_fee_status_check;
ALTER TABLE members ADD CONSTRAINT members_fee_status_check 
CHECK (fee_status IN ('paid', 'unpaid', 'due', 'overdue'));

-- Allow NULL for last_payment
ALTER TABLE members ALTER COLUMN last_payment DROP NOT NULL;

-- Test the fix
SELECT 'Constraint fixed successfully' as status;`

    navigator.clipboard.writeText(quickFixScript)
    toast.success("Quick fix SQL script copied to clipboard!")
  }

  return (
    <Card className="border-orange-200 bg-orange-50 dark:bg-orange-900/20 dark:border-orange-800 mb-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-orange-800 dark:text-orange-200">
          <Database className="h-5 w-5" />
          Database Setup Required
        </CardTitle>
        <CardDescription className="text-orange-700 dark:text-orange-300">
          Set up your Supabase database tables to start using the gym management system
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm text-orange-800 dark:text-orange-200">Database Connection:</span>
            <Badge
              variant="outline"
              className={`${
                connectionStatus === "connected"
                  ? "bg-green-100 dark:bg-green-900/40 border-green-300 dark:border-green-700 text-green-800 dark:text-green-200"
                  : connectionStatus === "failed"
                    ? "bg-red-100 dark:bg-red-900/40 border-red-300 dark:border-red-700 text-red-800 dark:text-red-200"
                    : "bg-orange-100 dark:bg-orange-900/40 border-orange-300 dark:border-orange-700 text-orange-800 dark:text-orange-200"
              }`}
            >
              {connectionStatus === "connected" && <CheckCircle className="h-3 w-3 mr-1" />}
              {connectionStatus === "failed" && <AlertCircle className="h-3 w-3 mr-1" />}
              {connectionStatus === "unknown" && <Database className="h-3 w-3 mr-1" />}
              {connectionStatus === "connected" ? "Connected" : connectionStatus === "failed" ? "Failed" : "Unknown"}
            </Badge>
          </div>
          <Button
            onClick={testConnection}
            disabled={testing}
            size="sm"
            variant="outline"
            className="bg-transparent border-orange-300 dark:border-orange-700 text-orange-800 dark:text-orange-200 hover:bg-orange-100 dark:hover:bg-orange-900/40"
          >
            {testing ? "Testing..." : "Test Connection"}
          </Button>
        </div>

        <div className="text-xs text-orange-700 dark:text-orange-300 bg-orange-100 dark:bg-orange-900/40 p-3 rounded-lg">
          <p className="font-medium mb-2">To set up your database:</p>
          <ol className="list-decimal list-inside space-y-1">
            <li>Go to your Supabase project dashboard</li>
            <li>Navigate to the SQL Editor</li>
            <li>Choose the appropriate SQL script below:</li>
            <li className="ml-4">
              • <strong>New Setup:</strong> Use "Create Tables" script
            </li>
            <li className="ml-4">
              • <strong>Fix Existing:</strong> Use "Migration" or "Quick Fix" script
            </li>
            <li>Run the script and test the connection</li>
          </ol>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <Button onClick={copyCreateSQL} size="sm" className="bg-orange-600 hover:bg-orange-700 text-white">
            <Copy className="h-3 w-3 mr-1" />
            Create Tables SQL
          </Button>
          <Button
            onClick={copyMigrationSQL}
            size="sm"
            variant="outline"
            className="bg-transparent border-orange-300 dark:border-orange-700 text-orange-800 dark:text-orange-200 hover:bg-orange-100 dark:hover:bg-orange-900/40"
          >
            <Wrench className="h-3 w-3 mr-1" />
            Migration SQL
          </Button>
          <Button
            onClick={copyQuickFixSQL}
            size="sm"
            variant="outline"
            className="bg-transparent border-green-300 dark:border-green-700 text-green-800 dark:text-green-200 hover:bg-green-100 dark:hover:bg-green-900/40"
          >
            <CheckCircle className="h-3 w-3 mr-1" />
            Quick Fix SQL
          </Button>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={() => window.open("https://supabase.com/dashboard", "_blank")}
            size="sm"
            variant="outline"
            className="bg-transparent border-orange-300 dark:border-orange-700 text-orange-800 dark:text-orange-200 hover:bg-orange-100 dark:hover:bg-orange-900/40"
          >
            Open Supabase Dashboard
          </Button>
        </div>

        {/* Error-specific help */}
        <div className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-200 dark:border-red-800">
          <p className="font-medium mb-1">🚨 Getting constraint errors?</p>
          <p className="mb-2">
            If you see "violates check constraint" or "not-null constraint" errors, your existing table needs to be
            fixed.
          </p>
          <p>
            Use the <strong>Quick Fix SQL</strong> script for a simple solution, or the <strong>Migration SQL</strong>{" "}
            for a complete fix with verification.
          </p>
        </div>

        {/* PostgreSQL version note */}
        <div className="text-xs text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-800">
          <p className="font-medium mb-1">ℹ️ PostgreSQL Compatibility</p>
          <p>
            The SQL scripts are updated to work with modern PostgreSQL versions (including Supabase). If you encounter
            any column reference errors, use the <strong>Quick Fix SQL</strong> instead.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
