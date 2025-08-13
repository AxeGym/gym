"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { motion } from "framer-motion"

const data = [
  { day: "Mon", attendance: 0 },
  { day: "Tue", attendance: 0 },
  { day: "Wed", attendance: 0 },
  { day: "Thu", attendance: 0 },
  { day: "Fri", attendance: 0 },
  { day: "Sat", attendance: 0 },
  { day: "Sun", attendance: 0 },
]

export function AttendanceChart() {
  return (
    <Card className="border-blue-200 dark:border-gray-700 shadow-lg bg-white dark:bg-gray-900">
      <CardHeader>
        <CardTitle className="text-blue-900 dark:text-blue-100">Weekly Attendance</CardTitle>
        <CardDescription className="text-gray-600 dark:text-gray-400">
          Member check-ins for the past 7 days
        </CardDescription>
      </CardHeader>
      <CardContent>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="h-[300px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" className="dark:stroke-gray-700" />
              <XAxis dataKey="day" stroke="#1e40af" className="dark:stroke-blue-300" fontSize={12} />
              <YAxis stroke="#1e40af" className="dark:stroke-blue-300" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1e40af",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                }}
              />
              <Bar dataKey="attendance" fill="url(#blueGradient)" radius={[4, 4, 0, 0]} />
              <defs>
                <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#1e40af" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </CardContent>
    </Card>
  )
}
