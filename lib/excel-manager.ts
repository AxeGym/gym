"use client"

import * as XLSX from "xlsx"

export interface Member {
  id: number
  name: string
  memberId: string
  phone: string
  feeStatus: "paid" | "due" | "overdue"
  lastPayment: string
  amount: number
  joinDate: string
  fingerprintData?: string
}

export interface AttendanceRecord {
  id: number
  memberId: string
  memberName: string
  checkIn: string
  checkOut?: string
  date: string
}

export class ExcelManager {
  private membersFile = "gym_members.xlsx"
  private attendanceFile = "gym_attendance.xlsx"

  // Create Excel file structure
  private createMembersWorkbook(members: Member[]) {
    const ws = XLSX.utils.json_to_sheet(
      members.map((member) => ({
        "Member ID": member.memberId,
        "Full Name": member.name,
        "Phone Number": member.phone,
        "Monthly Fee": member.amount,
        "Fee Status": member.feeStatus,
        "Last Payment": member.lastPayment,
        "Join Date": member.joinDate,
        "Fingerprint ID": member.fingerprintData || "Not Registered",
      })),
    )

    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Members")
    return wb
  }

  private createAttendanceWorkbook(attendance: AttendanceRecord[]) {
    const ws = XLSX.utils.json_to_sheet(
      attendance.map((record) => ({
        Date: record.date,
        "Member ID": record.memberId,
        "Member Name": record.memberName,
        "Check In": record.checkIn,
        "Check Out": record.checkOut || "Not Checked Out",
      })),
    )

    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Attendance")
    return wb
  }

  // Save members to Excel file
  async saveMembers(members: Member[]): Promise<void> {
    try {
      const wb = this.createMembersWorkbook(members)
      const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" })

      // Save to browser's download folder
      const blob = new Blob([wbout], { type: "application/octet-stream" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = this.membersFile
      a.click()
      URL.revokeObjectURL(url)

      // Also save to localStorage for persistence
      localStorage.setItem("gym_members", JSON.stringify(members))
    } catch (error) {
      console.error("Error saving members to Excel:", error)
      throw error
    }
  }

  // Save attendance to Excel file
  async saveAttendance(attendance: AttendanceRecord[]): Promise<void> {
    try {
      const wb = this.createAttendanceWorkbook(attendance)
      const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" })

      const blob = new Blob([wbout], { type: "application/octet-stream" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = this.attendanceFile
      a.click()
      URL.revokeObjectURL(url)

      // Also save to localStorage
      localStorage.setItem("gym_attendance", JSON.stringify(attendance))
    } catch (error) {
      console.error("Error saving attendance to Excel:", error)
      throw error
    }
  }

  // Load members from localStorage
  loadMembers(): Member[] {
    try {
      const stored = localStorage.getItem("gym_members")
      return stored ? JSON.parse(stored) : []
    } catch (error) {
      console.error("Error loading members:", error)
      return []
    }
  }

  // Load attendance from localStorage
  loadAttendance(): AttendanceRecord[] {
    try {
      const stored = localStorage.getItem("gym_attendance")
      return stored ? JSON.parse(stored) : []
    } catch (error) {
      console.error("Error loading attendance:", error)
      return []
    }
  }

  // Import members from Excel file
  async importMembers(file: File): Promise<Member[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer)
          const workbook = XLSX.read(data, { type: "array" })
          const worksheet = workbook.Sheets[workbook.SheetNames[0]]
          const jsonData = XLSX.utils.sheet_to_json(worksheet)

          const members: Member[] = jsonData.map((row: any, index) => ({
            id: index + 1,
            name: row["Full Name"] || "",
            memberId: row["Member ID"] || `GYM${String(index + 1).padStart(3, "0")}`,
            phone: row["Phone Number"] || "",
            feeStatus: row["Fee Status"] || "due",
            lastPayment: row["Last Payment"] || new Date().toISOString().split("T")[0],
            amount: Number(row["Monthly Fee"]) || 0,
            joinDate: row["Join Date"] || new Date().toISOString().split("T")[0],
            fingerprintData: row["Fingerprint ID"] !== "Not Registered" ? row["Fingerprint ID"] : undefined,
          }))

          resolve(members)
        } catch (error) {
          reject(error)
        }
      }
      reader.onerror = () => reject(new Error("Failed to read file"))
      reader.readAsArrayBuffer(file)
    })
  }

  // Export all data
  async exportAllData(members: Member[], attendance: AttendanceRecord[]): Promise<void> {
    try {
      // Create a workbook with multiple sheets
      const wb = XLSX.utils.book_new()

      // Members sheet
      const membersWs = XLSX.utils.json_to_sheet(
        members.map((member) => ({
          "Member ID": member.memberId,
          "Full Name": member.name,
          "Phone Number": member.phone,
          "Monthly Fee": member.amount,
          "Fee Status": member.feeStatus,
          "Last Payment": member.lastPayment,
          "Join Date": member.joinDate,
          "Fingerprint ID": member.fingerprintData || "Not Registered",
        })),
      )

      // Attendance sheet
      const attendanceWs = XLSX.utils.json_to_sheet(
        attendance.map((record) => ({
          Date: record.date,
          "Member ID": record.memberId,
          "Member Name": record.memberName,
          "Check In": record.checkIn,
          "Check Out": record.checkOut || "Not Checked Out",
        })),
      )

      XLSX.utils.book_append_sheet(wb, membersWs, "Members")
      XLSX.utils.book_append_sheet(wb, attendanceWs, "Attendance")

      const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" })
      const blob = new Blob([wbout], { type: "application/octet-stream" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `gym_data_${new Date().toISOString().split("T")[0]}.xlsx`
      a.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Error exporting all data:", error)
      throw error
    }
  }
}

// Singleton instance
export const excelManager = new ExcelManager()
