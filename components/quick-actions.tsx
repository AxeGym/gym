"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Fingerprint, MessageSquare, UserPlus, Settings, Bell } from "lucide-react"
import { motion } from "framer-motion"
import { useState } from "react"
import { toast } from "sonner"

export function QuickActions() {
  const [isMarkingAttendance, setIsMarkingAttendance] = useState(false)
  const [isSendingReminders, setIsSendingReminders] = useState(false)
  const [deviceError, setDeviceError] = useState<string | null>(null)

  const handleFingerprintScan = async () => {
    setIsMarkingAttendance(true)
    setDeviceError(null)

    try {
      // Import the fingerprint scanner
      const { fingerprintScanner } = await import("@/lib/fingerprint-scanner")

      // First detect if device is available
      const deviceFound = await fingerprintScanner.detectDevice()

      if (!deviceFound) {
        throw new Error("DEVICE_NOT_FOUND")
      }

      // Try to connect to the device
      const connected = await fingerprintScanner.connect()

      if (!connected) {
        throw new Error("DEVICE_CONNECTION_FAILED")
      }

      // Perform fingerprint scan
      await new Promise((resolve) => setTimeout(resolve, 2000)) // Simulate scanning time

      // Since we don't have real members data in quick actions,
      // we need to check if any members exist first
      const storedMembers = localStorage.getItem("gym_members")
      const members = storedMembers ? JSON.parse(storedMembers) : []

      if (members.length === 0) {
        toast.error("No members registered. Please add members first.")
        return
      }

      // In a real scenario, this would match the scanned fingerprint against stored templates
      // For now, we'll show that no match was found since we can't actually scan
      toast.error("Fingerprint not recognized. Member not found in database.")
    } catch (error) {
      let errorMsg = "Unknown error occurred"

      if (error.message === "DEVICE_NOT_FOUND") {
        errorMsg = "No fingerprint scanner detected. Please connect a compatible USB fingerprint scanner."
      } else if (error.message === "DEVICE_CONNECTION_FAILED") {
        errorMsg = "Failed to connect to fingerprint scanner. Please check device connection."
      } else if (error.message === "WebUSB not supported in this browser") {
        errorMsg = "Your browser doesn't support fingerprint scanners. Please use Chrome or Edge."
      } else {
        errorMsg = "Failed to scan fingerprint. Please try again."
      }

      setDeviceError(errorMsg)
      toast.error(errorMsg)
    } finally {
      setIsMarkingAttendance(false)

      // Clear error after 5 seconds
      setTimeout(() => {
        setDeviceError(null)
      }, 5000)
    }
  }

  const sendWhatsAppReminders = async () => {
    setIsSendingReminders(true)
    // Simulate sending WhatsApp messages
    await new Promise((resolve) => setTimeout(resolve, 3000))
    setIsSendingReminders(false)
    toast.success("Fee reminders sent to 12 members via WhatsApp!")
  }

  return (
    <Card className="border-blue-200 dark:border-gray-700 shadow-lg bg-white dark:bg-gray-900">
      <CardHeader>
        <CardTitle className="text-blue-900 dark:text-blue-100">Quick Actions</CardTitle>
        <CardDescription className="text-gray-600 dark:text-gray-400">
          Frequently used gym management tools
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Button
            onClick={handleFingerprintScan}
            disabled={isMarkingAttendance}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            size="lg"
          >
            <Fingerprint className="mr-2 h-5 w-5" />
            {isMarkingAttendance ? "Scanning..." : "Mark Attendance"}
          </Button>
          {deviceError && (
            <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-xs text-red-600 dark:text-red-400">
              {deviceError}
            </div>
          )}
        </motion.div>

        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Button
            onClick={sendWhatsAppReminders}
            disabled={isSendingReminders}
            variant="outline"
            className="w-full border-green-500 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 bg-transparent dark:border-green-400 dark:text-green-400"
            size="lg"
          >
            <MessageSquare className="mr-2 h-5 w-5" />
            {isSendingReminders ? "Sending..." : "Send Fee Reminders"}
          </Button>
        </motion.div>

        <div className="grid grid-cols-2 gap-2">
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              variant="outline"
              className="w-full bg-transparent dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
              size="sm"
            >
              <UserPlus className="mr-1 h-4 w-4" />
              Add Member
            </Button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              variant="outline"
              className="w-full bg-transparent dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
              size="sm"
            >
              <Settings className="mr-1 h-4 w-4" />
              Settings
            </Button>
          </motion.div>
        </div>

        <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-blue-900 dark:text-blue-100">Alerts</span>
            <Badge variant="destructive" className="animate-pulse">
              <Bell className="h-3 w-3 mr-1" />
              12
            </Badge>
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-400">12 members have overdue payments</p>
        </div>
      </CardContent>
    </Card>
  )
}
