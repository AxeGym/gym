"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, AlertTriangle } from "lucide-react"
import { motion } from "framer-motion"
import { AttendanceChart } from "@/components/attendance-chart"
import { RecentActivity } from "@/components/recent-activity"
import { QuickActions } from "@/components/quick-actions"
import { UnpaidMembers } from "@/components/unpaid-members"
import { SetupGuide } from "@/components/setup-guide"
import { db } from "@/lib/database"

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalMembers: 0,
    presentToday: 0,
    unpaidFees: 0,
    attendanceRate: 0,
    newMembersThisMonth: 0,
  })
  const [loading, setLoading] = useState(true)
  const [currentTime, setCurrentTime] = useState<Date | null>(null)
  const [mounted, setMounted] = useState(false)

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
      },
    },
  }

  useEffect(() => {
    setMounted(true)
    setCurrentTime(new Date())

    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      const [members, todayAttendance, feeStats] = await Promise.all([
        db.getMembers(),
        db.getAttendanceRecords(new Date().toISOString().split("T")[0]),
        db.getMembersByFeeStatus(),
      ])

      setStats({
        totalMembers: members.length,
        presentToday: todayAttendance.length,
        unpaidFees: feeStats.due + feeStats.overdue + (feeStats as any).unpaid || 0,
        attendanceRate: members.length > 0 ? Math.round((todayAttendance.length / members.length) * 100) : 0,
        newMembersThisMonth: members.filter((m) => {
          const joinDate = new Date(m.join_date)
          const now = new Date()
          return joinDate.getMonth() === now.getMonth() && joinDate.getFullYear() === now.getFullYear()
        }).length,
      })
    } catch (error) {
      console.error("Error loading dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-blue-600 dark:text-blue-300">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto p-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-blue-900 dark:text-blue-100 mb-2">AXE Gym & Fitness</h1>
              <p className="text-blue-600 dark:text-blue-300">
                {mounted && currentTime
                  ? currentTime.toLocaleDateString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })
                  : "Loading..."}
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-mono text-blue-900 dark:text-blue-100">
                {mounted && currentTime ? currentTime.toLocaleTimeString() : "--:--:--"}
              </div>
              <Badge
                variant="outline"
                className="mt-2 border-blue-200 dark:border-gray-600 text-blue-700 dark:text-blue-300"
              >
                Live Dashboard
              </Badge>
            </div>
          </div>
        </motion.div>

        {/* Setup Guide */}
        <SetupGuide />

        {/* Stats Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 mb-8"
        >
          <motion.div variants={itemVariants}>
            <Card className="border-blue-200 dark:border-gray-700 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-r from-blue-500 to-blue-600 text-white">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Users className="h-5 w-5" />
                  Present Today
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold mb-1">{stats.presentToday}</div>
                <p className="text-blue-100 text-sm">out of {stats.totalMembers} members</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="border-orange-200 dark:border-gray-700 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-r from-orange-500 to-orange-600 text-white">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <AlertTriangle className="h-5 w-5" />
                  Unpaid Fees
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold mb-1">{stats.unpaidFees}</div>
                <p className="text-orange-100 text-sm">members need reminders</p>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Main Content Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* Attendance Chart */}
          <motion.div variants={itemVariants} className="lg:col-span-2">
            <AttendanceChart />
          </motion.div>

          {/* Quick Actions */}
          <motion.div variants={itemVariants}>
            <QuickActions />
          </motion.div>

          {/* Unpaid Members */}
          <motion.div variants={itemVariants} className="lg:col-span-2">
            <UnpaidMembers />
          </motion.div>

          {/* Recent Activity */}
          <motion.div variants={itemVariants}>
            <RecentActivity />
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}
