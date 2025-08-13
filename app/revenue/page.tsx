"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DollarSign, TrendingUp, Calendar, Users, Download } from "lucide-react"
import { motion } from "framer-motion"
import { db } from "@/lib/database"
import type { Member } from "@/lib/supabase"

export default function RevenuePage() {
  const [members, setMembers] = useState<Member[]>([])
  const [revenueStats, setRevenueStats] = useState({
    totalRevenue: 0,
    monthlyRevenue: 0,
    paidMembers: 0,
    averageFee: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRevenueData()
  }, [])

  const loadRevenueData = async () => {
    setLoading(true)
    try {
      const membersData = await db.getMembers()
      setMembers(membersData)

      const paidMembers = membersData.filter((m) => m.fee_status === "paid")
      const monthlyRevenue = paidMembers.reduce((sum, member) => sum + member.monthly_amount, 0)
      const totalRevenue = monthlyRevenue * 12 // Assuming annual calculation
      const averageFee = paidMembers.length > 0 ? monthlyRevenue / paidMembers.length : 0

      setRevenueStats({
        totalRevenue,
        monthlyRevenue,
        paidMembers: paidMembers.length,
        averageFee,
      })
    } catch (error) {
      console.error("Error loading revenue data:", error)
    } finally {
      setLoading(false)
    }
  }

  const exportRevenueReport = () => {
    const reportData = {
      generatedAt: new Date().toISOString(),
      stats: revenueStats,
      paidMembers: members.filter((m) => m.fee_status === "paid"),
      unpaidMembers: members.filter((m) => m.fee_status !== "paid"),
    }

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `revenue_report_${new Date().toISOString().split("T")[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-blue-600 dark:text-blue-300">Loading revenue data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto p-6">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-blue-900 dark:text-blue-100 mb-2">Revenue Management</h1>
              <p className="text-blue-600 dark:text-blue-300">Track gym income and member payments</p>
            </div>
            <Button
              onClick={exportRevenueReport}
              variant="outline"
              className="bg-transparent dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <Download className="mr-2 h-4 w-4" />
              Export Report
            </Button>
          </div>
        </motion.div>

        {/* Revenue Stats */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          <Card className="border-green-200 dark:border-gray-700 bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <DollarSign className="h-5 w-5" />
                Monthly Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">PKR {revenueStats.monthlyRevenue.toLocaleString()}</div>
              <p className="text-green-100 text-sm">Current month</p>
            </CardContent>
          </Card>

          <Card className="border-blue-200 dark:border-gray-700 bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <TrendingUp className="h-5 w-5" />
                Annual Projection
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">PKR {revenueStats.totalRevenue.toLocaleString()}</div>
              <p className="text-blue-100 text-sm">Estimated yearly</p>
            </CardContent>
          </Card>

          <Card className="border-purple-200 dark:border-gray-700 bg-gradient-to-r from-purple-500 to-purple-600 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Users className="h-5 w-5" />
                Paying Members
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{revenueStats.paidMembers}</div>
              <p className="text-purple-100 text-sm">Active subscribers</p>
            </CardContent>
          </Card>

          <Card className="border-orange-200 dark:border-gray-700 bg-gradient-to-r from-orange-500 to-orange-600 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Calendar className="h-5 w-5" />
                Average Fee
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">PKR {Math.round(revenueStats.averageFee).toLocaleString()}</div>
              <p className="text-orange-100 text-sm">Per member</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Revenue Breakdown */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="border-blue-200 dark:border-gray-700 shadow-lg bg-white dark:bg-gray-900">
            <CardHeader>
              <CardTitle className="text-blue-900 dark:text-blue-100">Revenue Breakdown</CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400">
                Detailed view of member payments and fee status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {["paid", "unpaid", "due", "overdue"].map((status) => {
                  const count = members.filter((m) => m.fee_status === status).length
                  const revenue = members
                    .filter((m) => m.fee_status === status)
                    .reduce((sum, m) => sum + (status === "paid" ? m.monthly_amount : 0), 0)

                  return (
                    <div
                      key={status}
                      className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-900 dark:text-gray-100 capitalize">
                          {status}
                        </span>
                        <Badge
                          variant={
                            status === "paid"
                              ? "default"
                              : status === "unpaid"
                                ? "secondary"
                                : status === "due"
                                  ? "secondary"
                                  : "destructive"
                          }
                          className={
                            status === "paid"
                              ? "bg-green-500"
                              : status === "unpaid"
                                ? "bg-gray-500"
                                : status === "due"
                                  ? "bg-orange-500"
                                  : "bg-red-500"
                          }
                        >
                          {count}
                        </Badge>
                      </div>
                      <div className="text-lg font-bold text-gray-900 dark:text-gray-100">
                        PKR {revenue.toLocaleString()}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {status === "paid" ? "Revenue generated" : "Potential revenue"}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Member Payment List */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Recent Payments</h3>
                {members
                  .filter((m) => m.fee_status === "paid")
                  .slice(0, 10)
                  .map((member, index) => (
                    <motion.div
                      key={member.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-blue-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center">
                          <span className="text-green-600 dark:text-green-400 font-semibold text-sm">
                            {member.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-gray-100">{member.name}</h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400">{member.member_id}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                          PKR {member.monthly_amount.toLocaleString()}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Last: {member.last_payment}</p>
                      </div>
                    </motion.div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
