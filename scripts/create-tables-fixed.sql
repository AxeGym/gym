-- Create members table with correct schema and constraints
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

-- Create indexes for better performance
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

-- Insert default gym settings if not exists
INSERT INTO gym_settings (gym_name, currency, default_membership_fee)
SELECT 'AXE Gym and Fitness', 'PKR', 5000
WHERE NOT EXISTS (SELECT 1 FROM gym_settings);
