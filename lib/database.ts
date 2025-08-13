"use client"

import { supabase, type Member, type AttendanceRecord, type GymSettings } from "./supabase"
import { toast } from "sonner"

// Valid fee status values that match the database constraint
const VALID_FEE_STATUSES = ["paid", "unpaid", "due", "overdue"] as const
type ValidFeeStatus = (typeof VALID_FEE_STATUSES)[number]

export class DatabaseService {
  // Validate fee status
  private validateFeeStatus(status: string): status is ValidFeeStatus {
    return VALID_FEE_STATUSES.includes(status as ValidFeeStatus)
  }

  // Test database connection
  async testConnection(): Promise<boolean> {
    try {
      const { data, error } = await supabase.from("members").select("count", { count: "exact", head: true })
      if (error) {
        console.error("Database connection test failed:", error)
        return false
      }
      return true
    } catch (error) {
      console.error("Database connection test failed:", error)
      return false
    }
  }

  // Members CRUD operations
  async getMembers(): Promise<Member[]> {
    try {
      const { data, error } = await supabase
        .from("members")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Supabase error:", error)
        throw error
      }
      return data || []
    } catch (error) {
      console.error("Error fetching members:", error)
      toast.error("Failed to load members")
      return []
    }
  }

  async addMember(memberData: Omit<Member, "id" | "created_at" | "updated_at">): Promise<Member | null> {
    try {
      console.log("Adding member with data:", memberData)

      // Test connection first
      const connectionOk = await this.testConnection()
      if (!connectionOk) {
        throw new Error("Database connection failed")
      }

      // Validate fee status
      if (!this.validateFeeStatus(memberData.fee_status)) {
        throw new Error(
          `Invalid fee status: ${memberData.fee_status}. Must be one of: ${VALID_FEE_STATUSES.join(", ")}`,
        )
      }

      // Generate unique member ID
      let uniqueMemberId = memberData.member_id
      if (!uniqueMemberId) {
        // Get the highest existing member ID number
        const { data: existingMembers } = await supabase
          .from("members")
          .select("member_id")
          .like("member_id", "GYM%")
          .order("member_id", { ascending: false })
          .limit(1)

        let nextNumber = 1
        if (existingMembers && existingMembers.length > 0) {
          const lastId = existingMembers[0].member_id
          const lastNumber = Number.parseInt(lastId.replace("GYM", ""))
          nextNumber = isNaN(lastNumber) ? 1 : lastNumber + 1
        }

        uniqueMemberId = `GYM${String(nextNumber).padStart(3, "0")}`
      }

      // Double-check uniqueness
      const { data: existingMember } = await supabase
        .from("members")
        .select("id")
        .eq("member_id", uniqueMemberId)
        .single()

      if (existingMember) {
        // If still duplicate, add timestamp
        uniqueMemberId = `GYM${String(Date.now()).slice(-6)}`
      }

      // Ensure data is properly formatted
      const cleanedData = {
        ...memberData,
        member_id: uniqueMemberId,
        fee_status: memberData.fee_status as ValidFeeStatus,
        last_payment: memberData.last_payment || null,
        monthly_amount: Number(memberData.monthly_amount),
      }

      console.log("Cleaned data for insertion:", cleanedData)

      const { data, error } = await supabase.from("members").insert([cleanedData]).select().single()

      if (error) {
        console.error("Supabase insert error:", error)
        console.error("Error details:", {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code,
        })
        throw error
      }

      console.log("Member added successfully:", data)
      toast.success("Member added successfully!")
      return data
    } catch (error: any) {
      console.error("Error adding member:", error)

      // Provide more specific error messages
      if (error.code === "23505") {
        if (error.message?.includes("member_id")) {
          toast.error("Member ID already exists. Please try again with a different ID.")
        } else {
          toast.error("Duplicate entry detected. Please check your data.")
        }
      } else if (error.code === "23502") {
        if (error.message?.includes("last_payment")) {
          toast.error(
            "Database schema issue: last_payment column needs to allow NULL values. Please run the migration SQL script.",
          )
        } else {
          toast.error("Missing required field. Please fill all required fields.")
        }
      } else if (error.code === "23514" || error.message?.includes("check constraint")) {
        toast.error("Invalid fee status value. Please run the migration SQL script to fix the database constraint.")
      } else if (error.message?.includes("violates not-null constraint")) {
        toast.error("Database constraint error. Please run the migration SQL script to fix the table structure.")
      } else if (error.message?.includes("relation") && error.message?.includes("does not exist")) {
        toast.error("Database tables not found. Please run the setup SQL scripts first.")
      } else if (error.message?.includes("connection")) {
        toast.error("Database connection failed. Please check your Supabase configuration.")
      } else if (error.message?.includes("Invalid fee status")) {
        toast.error(error.message)
      } else {
        toast.error(`Failed to add member: ${error.message || "Unknown error"}`)
      }
      return null
    }
  }

  async updateMember(id: number, updates: Partial<Member>): Promise<Member | null> {
    try {
      // Validate fee status if it's being updated
      if (updates.fee_status && !this.validateFeeStatus(updates.fee_status)) {
        throw new Error(`Invalid fee status: ${updates.fee_status}. Must be one of: ${VALID_FEE_STATUSES.join(", ")}`)
      }

      const cleanedUpdates = {
        ...updates,
        updated_at: new Date().toISOString(),
        last_payment: updates.last_payment || null, // Ensure null instead of undefined
      }

      const { data, error } = await supabase.from("members").update(cleanedUpdates).eq("id", id).select().single()

      if (error) {
        console.error("Supabase update error:", error)
        throw error
      }
      return data
    } catch (error) {
      console.error("Error updating member:", error)
      toast.error("Failed to update member")
      return null
    }
  }

  async deleteMember(id: number): Promise<boolean> {
    try {
      const { error } = await supabase
        .from("members")
        .update({ is_active: false, updated_at: new Date().toISOString() })
        .eq("id", id)

      if (error) {
        console.error("Supabase delete error:", error)
        throw error
      }
      toast.success("Member removed successfully!")
      return true
    } catch (error) {
      console.error("Error deleting member:", error)
      toast.error("Failed to remove member")
      return false
    }
  }

  async updateMemberFeeStatus(id: number, feeStatus: ValidFeeStatus): Promise<Member | null> {
    try {
      // Validate fee status
      if (!this.validateFeeStatus(feeStatus)) {
        throw new Error(`Invalid fee status: ${feeStatus}. Must be one of: ${VALID_FEE_STATUSES.join(", ")}`)
      }

      const updateData: any = {
        fee_status: feeStatus,
        updated_at: new Date().toISOString(),
      }

      // Update last_payment based on fee status
      if (feeStatus === "paid") {
        updateData.last_payment = new Date().toISOString().split("T")[0]
      } else {
        updateData.last_payment = null
      }

      const { data, error } = await supabase.from("members").update(updateData).eq("id", id).select().single()

      if (error) {
        console.error("Supabase fee status update error:", error)
        throw error
      }
      toast.success(`Member fee status updated to ${feeStatus}!`)
      return data
    } catch (error) {
      console.error("Error updating member fee status:", error)
      toast.error("Failed to update fee status")
      return null
    }
  }

  // Attendance CRUD operations
  async getAttendanceRecords(date?: string): Promise<AttendanceRecord[]> {
    try {
      let query = supabase.from("attendance").select("*").order("created_at", { ascending: false })

      if (date) {
        query = query.eq("date", date)
      }

      const { data, error } = await query
      if (error) {
        console.error("Supabase attendance error:", error)
        throw error
      }
      return data || []
    } catch (error) {
      console.error("Error fetching attendance:", error)
      toast.error("Failed to load attendance records")
      return []
    }
  }

  async markAttendance(attendanceData: Omit<AttendanceRecord, "id" | "created_at">): Promise<AttendanceRecord | null> {
    try {
      // Check if member already checked in today
      const today = new Date().toISOString().split("T")[0]
      const { data: existing } = await supabase
        .from("attendance")
        .select("*")
        .eq("member_id", attendanceData.member_id)
        .eq("date", today)
        .single()

      if (existing) {
        toast.error("Member already checked in today!")
        return null
      }

      const { data, error } = await supabase.from("attendance").insert([attendanceData]).select().single()

      if (error) {
        console.error("Supabase attendance insert error:", error)
        throw error
      }
      toast.success(`${attendanceData.member_name} checked in successfully!`)
      return data
    } catch (error) {
      console.error("Error marking attendance:", error)
      toast.error("Failed to mark attendance")
      return null
    }
  }

  async markCheckout(memberId: string): Promise<boolean> {
    try {
      const today = new Date().toISOString().split("T")[0]
      const checkoutTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })

      const { error } = await supabase
        .from("attendance")
        .update({ check_out: checkoutTime })
        .eq("member_id", memberId)
        .eq("date", today)

      if (error) {
        console.error("Supabase checkout error:", error)
        throw error
      }
      return true
    } catch (error) {
      console.error("Error marking checkout:", error)
      return false
    }
  }

  // Settings operations
  async getSettings(): Promise<GymSettings | null> {
    try {
      const { data, error } = await supabase.from("gym_settings").select("*").single()

      if (error && error.code !== "PGRST116") {
        console.error("Supabase settings error:", error)
        throw error
      }
      return data
    } catch (error) {
      console.error("Error fetching settings:", error)
      return null
    }
  }

  async updateSettings(settings: Partial<GymSettings>): Promise<GymSettings | null> {
    try {
      const { data: existing } = await supabase.from("gym_settings").select("id").single()

      let result
      if (existing) {
        // Update existing settings
        const { data, error } = await supabase
          .from("gym_settings")
          .update({ ...settings, updated_at: new Date().toISOString() })
          .eq("id", existing.id)
          .select()
          .single()

        if (error) throw error
        result = data
      } else {
        // Create new settings
        const { data, error } = await supabase.from("gym_settings").insert([settings]).select().single()

        if (error) throw error
        result = data
      }

      toast.success("Settings saved successfully!")
      return result
    } catch (error) {
      console.error("Error updating settings:", error)
      toast.error("Failed to save settings")
      return null
    }
  }

  // Analytics and reports
  async getAttendanceStats(startDate: string, endDate: string) {
    try {
      const { data, error } = await supabase
        .from("attendance")
        .select("date, member_id")
        .gte("date", startDate)
        .lte("date", endDate)

      if (error) throw error

      // Process data for charts
      const dailyStats = data?.reduce(
        (acc, record) => {
          const date = record.date
          acc[date] = (acc[date] || 0) + 1
          return acc
        },
        {} as Record<string, number>,
      )

      return dailyStats || {}
    } catch (error) {
      console.error("Error fetching attendance stats:", error)
      return {}
    }
  }

  async getMembersByFeeStatus() {
    try {
      const { data, error } = await supabase.from("members").select("fee_status").eq("is_active", true)

      if (error) throw error

      const stats = data?.reduce(
        (acc, member) => {
          acc[member.fee_status] = (acc[member.fee_status] || 0) + 1
          return acc
        },
        {} as Record<string, number>,
      )

      return {
        paid: stats?.paid || 0,
        due: stats?.due || 0,
        overdue: stats?.overdue || 0,
        unpaid: stats?.unpaid || 0,
        total: data?.length || 0,
      }
    } catch (error) {
      console.error("Error fetching fee stats:", error)
      return { paid: 0, due: 0, overdue: 0, unpaid: 0, total: 0 }
    }
  }

  // Backup and export
  async exportAllData() {
    try {
      const [members, attendance, settings] = await Promise.all([
        this.getMembers(),
        this.getAttendanceRecords(),
        this.getSettings(),
      ])

      return {
        members,
        attendance,
        settings,
        exportDate: new Date().toISOString(),
      }
    } catch (error) {
      console.error("Error exporting data:", error)
      toast.error("Failed to export data")
      return null
    }
  }
}

// Singleton instance
export const db = new DatabaseService()
