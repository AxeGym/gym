"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { motion } from "framer-motion"

const activities = []

const getActivityText = (type: string, user: string) => {
  switch (type) {
    case "checkin":
      return `${user} checked in`
    case "checkout":
      return `${user} checked out`
    case "payment":
      return `${user} made a payment`
    case "new_member":
      return `${user} joined the gym`
    default:
      return `${user} performed an action`
  }
}

export function RecentActivity() {
  return (
    <Card className="border-blue-200 dark:border-gray-700 shadow-lg bg-white dark:bg-gray-900">
      <CardHeader>
        <CardTitle className="text-blue-900 dark:text-blue-100">Recent Activity</CardTitle>
        <CardDescription className="text-gray-600 dark:text-gray-400">
          Latest member activities and transactions
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <p>No recent activity. Activity will appear here as members use the system.</p>
            </div>
          ) : (
            activities.map((activity, index) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center space-x-4 p-3 rounded-lg hover:bg-blue-50 dark:hover:bg-gray-800 transition-colors"
              >
                <div className={`p-2 rounded-full bg-gray-100 dark:bg-gray-700 ${activity.color}`}>
                  <activity.icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {getActivityText(activity.type, activity.user)}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{activity.time}</p>
                </div>
                <Badge
                  variant="outline"
                  className="text-xs border-blue-200 dark:border-gray-600 text-blue-700 dark:text-blue-300"
                >
                  {activity.type.replace("_", " ")}
                </Badge>
              </motion.div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
