"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Fingerprint, Search, UserCheck, Clock, Users } from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { db } from "@/lib/database"
import type { Member, AttendanceRecord } from "@/lib/supabase"

export default function AttendancePage() {
  const [members, setMembers] = useState<Member[]>([])
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isScanning, setIsScanning] = useState(false)
  const [deviceError, setDeviceError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    const [membersData, attendanceData] = await Promise.all([
      db.getMembers(),
      db.getAttendanceRecords(new Date().toISOString().split("T")[0]),
    ])
    setMembers(membersData)
    setAttendanceRecords(attendanceData)
    setLoading(false)
  }

  const handleFingerprintScan = async () => {
    setIsScanning(true)
    setDeviceError(null)

    try {
      if (members.length === 0) {
        toast.error("No members registered. Please add members first.")
        return
      }

      // Simulate fingerprint scanning process
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // For testing, randomly select a member who hasn't checked in today
      const today = new Date().toISOString().split("T")[0]
      const checkedInToday = attendanceRecords.map((record) => record.member_id)
      const availableMembers = members.filter((member) => !checkedInToday.includes(member.member_id))

      if (availableMembers.length === 0) {
        toast.error("All members have already checked in today!")
        return
      }

      // Randomly select a member for testing
      const randomMember = availableMembers[Math.floor(Math.random() * availableMembers.length)]

      // Mark attendance
      const attendanceData = {
        member_id: randomMember.member_id,
        member_name: randomMember.name,
        check_in: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        date: today,
      }

      const result = await db.markAttendance(attendanceData)
      if (result) {
        setAttendanceRecords((prev) => [result, ...prev])
        toast.success(`${randomMember.name} checked in successfully!`)
      }
    } catch (error) {
      setDeviceError("Failed to scan fingerprint. Please try again.")
      toast.error("Scanning failed. Please try again.")
    } finally {
      setIsScanning(false)
    }
  }

  const handleManualCheckIn = async (member: Member) => {
    const today = new Date().toISOString().split("T")[0]
    const alreadyCheckedIn = attendanceRecords.some((record) => record.member_id === member.member_id)

    if (alreadyCheckedIn) {
      toast.error(`${member.name} is already checked in today!`)
      return
    }

    const attendanceData = {
      member_id: member.member_id,
      member_name: member.name,
      check_in: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      date: today,
    }

    const result = await db.markAttendance(attendanceData)
    if (result) {
      setAttendanceRecords((prev) => [result, ...prev])
    }
  }

  const filteredMembers = members.filter(
    (member) =>
      member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.member_id.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const presentCount = attendanceRecords.length
  const totalCount = members.length

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-blue-600 dark:text-blue-300">Loading attendance data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto p-6">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-4xl font-bold text-blue-900 dark:text-blue-100 mb-2">Attendance Tracking</h1>
          <p className="text-blue-600 dark:text-blue-300">Real-time member check-in system</p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          <Card className="border-green-200 dark:border-gray-700 bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="h-5 w-5" />
                Present Today
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{presentCount}</div>
              <p className="text-green-100">out of {totalCount} members</p>
            </CardContent>
          </Card>

          <Card className="border-blue-200 dark:border-gray-700 bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Attendance Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0}%
              </div>
              <p className="text-blue-100">today's rate</p>
            </CardContent>
          </Card>

          <Card className="border-blue-200 dark:border-gray-700 shadow-lg bg-white dark:bg-gray-900">
            <CardHeader className="pb-2">
              <CardTitle className="text-blue-900 dark:text-blue-100">Quick Scan</CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                onClick={handleFingerprintScan}
                disabled={isScanning || members.length === 0}
                className="w-full bg-blue-600 hover:bg-blue-700"
                size="lg"
              >
                <Fingerprint className="mr-2 h-5 w-5" />
                {isScanning ? "Scanning..." : "Scan Fingerprint (Test)"}
              </Button>
              {deviceError && (
                <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-xs text-red-600 dark:text-red-400">
                  {deviceError}
                </div>
              )}
              {members.length === 0 && (
                <div className="mt-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded text-xs text-yellow-600 dark:text-yellow-400">
                  No members registered. Add members first.
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Today's Attendance */}
        {attendanceRecords.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="border-blue-200 dark:border-gray-700 shadow-lg bg-white dark:bg-gray-900 mb-6">
              <CardHeader>
                <CardTitle className="text-blue-900 dark:text-blue-100">Today's Check-ins</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Members who have checked in today
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {attendanceRecords.map((record, index) => (
                    <motion.div
                      key={record.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-green-50 dark:bg-green-900/20"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center">
                          <span className="text-green-600 dark:text-green-400 font-semibold text-sm">
                            {record.member_name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-gray-100">{record.member_name}</h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400">{record.member_id}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{record.check_in}</p>
                        <Badge className="bg-green-500 text-white">Present</Badge>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* All Members List */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="border-blue-200 dark:border-gray-700 shadow-lg bg-white dark:bg-gray-900">
            <CardHeader>
              <CardTitle className="text-blue-900 dark:text-blue-100">All Members</CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400">
                Click to manually check in members for testing
              </CardDescription>
              <div className="flex items-center space-x-2">
                <Search className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                <Input
                  placeholder="Search members..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="max-w-sm bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100"
                />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredMembers.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No members found. Add members to start tracking attendance.</p>
                  </div>
                ) : (
                  filteredMembers.map((member, index) => {
                    const isPresent = attendanceRecords.some((record) => record.member_id === member.member_id)
                    const checkInTime = attendanceRecords.find(
                      (record) => record.member_id === member.member_id,
                    )?.check_in

                    return (
                      <motion.div
                        key={member.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-blue-50 dark:hover:bg-gray-800 transition-colors"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-blue-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                            <span className="text-blue-600 dark:text-blue-400 font-semibold">
                              {member.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </span>
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900 dark:text-gray-100">{member.name}</h3>
                            <div className="flex items-center space-x-2">
                              <p className="text-sm text-gray-500 dark:text-gray-400">{member.member_id}</p>
                              {member.fingerprint_data?.startsWith("TEST_FP_") && (
                                <Badge
                                  variant="outline"
                                  className="text-xs bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 text-yellow-600 dark:text-yellow-400"
                                >
                                  Test
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4">
                          {checkInTime && (
                            <div className="text-right">
                              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{checkInTime}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Check-in time</p>
                            </div>
                          )}
                          <div className="flex items-center space-x-2">
                            <Badge
                              variant={isPresent ? "default" : "secondary"}
                              className={isPresent ? "bg-green-500" : "bg-gray-400"}
                            >
                              {isPresent ? "Present" : "Absent"}
                            </Badge>
                            {!isPresent && (
                              <Button
                                size="sm"
                                onClick={() => handleManualCheckIn(member)}
                                className="bg-blue-600 hover:bg-blue-700 text-white"
                              >
                                Check In
                              </Button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
