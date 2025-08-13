"use client"

import { createClient } from "@supabase/supabase-js"

// Your Supabase configuration
const supabaseUrl = "https://cagrqkuiqazahzhazasz.supabase.co"
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNhZ3Jxa3VpcWF6YWh6aGF6YXN6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE2NjE2NjEsImV4cCI6MjA2NzIzNzY2MX0.gcr902sJqaPXfV_vqM6N9w3h83LdyiiYtVz-kezgWlI"

// Helper function to check if Supabase is configured
export const isSupabaseConfigured = () => {
  return !!(
    supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith("https://") &&
    supabaseUrl.includes(".supabase.co")
  )
}

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Types for our database tables
export interface Member {
  id: number
  member_id: string
  name: string
  phone: string
  email?: string
  fee_status: "paid" | "due" | "overdue" | "unpaid"
  last_payment: string
  monthly_amount: number
  join_date: string
  fingerprint_data?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface AttendanceRecord {
  id: number
  member_id: string
  member_name: string
  check_in: string
  check_out?: string
  date: string
  created_at: string
}

export interface GymSettings {
  id: number
  gym_name: string
  gym_address?: string
  gym_phone?: string
  gym_email?: string
  currency: string
  timezone: string
  default_membership_fee: number
  overdue_grace_period: number
  auto_reminders: boolean
  reminder_days: number
  whatsapp_enabled: boolean
  whatsapp_api_key?: string
  email_notifications: boolean
  sms_notifications: boolean
  fingerprint_required: boolean
  backup_frequency: string
  data_retention: number
  created_at: string
  updated_at: string
}
