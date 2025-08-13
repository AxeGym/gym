"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Moon, Sun, Users, Save } from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { useTheme } from "@/components/theme-provider"
import { excelManager } from "@/lib/excel-manager"

interface GymSettings {
  gymName: string
  gymAddress: string
  gymPhone: string
  gymEmail: string
  currency: string
  timezone: string
  defaultMembershipFee: number
  overdueGracePeriod: number
  autoReminders: boolean
  reminderDays: number
  whatsappEnabled: boolean
  whatsappApiKey: string
  emailNotifications: boolean
  smsNotifications: boolean
  fingerprintRequired: boolean
  backupFrequency: string
  dataRetention: number
}

const defaultSettings: GymSettings = {
  gymName: "AXE Gym and Fitness",
  gymAddress: "",
  gymPhone: "",
  gymEmail: "",
  currency: "USD",
  timezone: "America/New_York",
  defaultMembershipFee: 50,
  overdueGracePeriod: 7,
  autoReminders: true,
  reminderDays: 3,
  whatsappEnabled: false,
  whatsappApiKey: "",
  emailNotifications: true,
  smsNotifications: false,
  fingerprintRequired: true,
  backupFrequency: "daily",
  dataRetention: 365,
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<GymSettings>(defaultSettings)
  const [isLoading, setIsLoading] = useState(false)
  const { theme, setTheme } = useTheme()

  useEffect(() => {
    // Load settings from localStorage
    const savedSettings = localStorage.getItem("gym_settings")
    if (savedSettings) {
      setSettings({ ...defaultSettings, ...JSON.parse(savedSettings) })
    }
  }, [])

  const saveSettings = async () => {
    setIsLoading(true)
    try {
      localStorage.setItem("gym_settings", JSON.stringify(settings))
      toast.success("Settings saved successfully!")
    } catch (error) {
      toast.error("Failed to save settings")
    } finally {
      setIsLoading(false)
    }
  }

  const resetSettings = () => {
    setSettings(defaultSettings)
    localStorage.removeItem("gym_settings")
    toast.success("Settings reset to defaults")
  }

  const exportData = async () => {
    try {
      const members = excelManager.loadMembers()
      const attendance = excelManager.loadAttendance()
      await excelManager.exportAllData(members, attendance)
      toast.success("All data exported successfully!")
    } catch (error) {
      toast.error("Failed to export data")
    }
  }

  const clearAllData = () => {
    if (confirm("Are you sure you want to clear all data? This action cannot be undone.")) {
      localStorage.removeItem("gym_members")
      localStorage.removeItem("gym_attendance")
      localStorage.removeItem("gym_settings")
      toast.success("All data cleared successfully")
    }
  }

  const updateSetting = (key: keyof GymSettings, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto p-6">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-4xl font-bold text-blue-900 dark:text-blue-100 mb-2">Settings</h1>
          <p className="text-blue-600 dark:text-blue-300">Configure your gym management system</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Appearance Settings */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
            <Card className="border-blue-200 dark:border-gray-700 shadow-lg bg-white dark:bg-gray-900">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-900 dark:text-blue-100">
                  {theme === "dark" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                  Appearance
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Customize the look and feel
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="dark-mode" className="text-gray-900 dark:text-gray-100">
                    Dark Mode
                  </Label>
                  <Switch
                    id="dark-mode"
                    checked={theme === "dark"}
                    onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-900 dark:text-gray-100">Theme</Label>
                  <Select value={theme} onValueChange={setTheme}>
                    <SelectTrigger className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600">
                      <SelectItem value="light">Light</SelectItem>
                      <SelectItem value="dark">Dark</SelectItem>
                      <SelectItem value="system">System</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Gym Information */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <Card className="border-blue-200 dark:border-gray-700 shadow-lg bg-white dark:bg-gray-900">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-900 dark:text-blue-100">
                  <Users className="h-5 w-5" />
                  Gym Information
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Basic information about your gym
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="gym-name" className="text-gray-900 dark:text-gray-100">
                      Gym Name
                    </Label>
                    <Input
                      id="gym-name"
                      value={settings.gymName}
                      onChange={(e) => updateSetting("gymName", e.target.value)}
                      placeholder="Enter gym name"
                      className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gym-phone" className="text-gray-900 dark:text-gray-100">
                      Phone Number
                    </Label>
                    <Input
                      id="gym-phone"
                      value={settings.gymPhone}
                      onChange={(e) => updateSetting("gymPhone", e.target.value)}
                      placeholder="+1 (555) 123-4567"
                      className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gym-email" className="text-gray-900 dark:text-gray-100">
                      Email Address
                    </Label>
                    <Input
                      id="gym-email"
                      type="email"
                      value={settings.gymEmail}
                      onChange={(e) => updateSetting("gymEmail", e.target.value)}
                      placeholder="info@axegym.com"
                      className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="currency" className="text-gray-900 dark:text-gray-100">
                      Currency
                    </Label>
                    <Select value={settings.currency} onValueChange={(value) => updateSetting("currency", value)}>
                      <SelectTrigger className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600">
                        <SelectItem value="USD">USD ($)</SelectItem>
                        <SelectItem value="EUR">EUR (€)</SelectItem>
                        <SelectItem value="GBP">GBP (£)</SelectItem>
                        <SelectItem value="INR">INR (₹)</SelectItem>
                        <SelectItem value="CAD">CAD (C$)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gym-address" className="text-gray-900 dark:text-gray-100">
                    Address
                  </Label>
                  <Input
                    id="gym-address"
                    value={settings.gymAddress}
                    onChange={(e) => updateSetting("gymAddress", e.target.value)}
                    placeholder="123 Fitness Street, City, State 12345"
                    className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100"
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Save/Reset Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="lg:col-span-3 flex justify-end space-x-4 mt-8"
          >
            <Button
              onClick={resetSettings}
              variant="outline"
              className="bg-transparent dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Reset to Defaults
            </Button>
            <Button onClick={saveSettings} disabled={isLoading} className="bg-blue-600 hover:bg-blue-700">
              <Save className="mr-2 h-4 w-4" />
              {isLoading ? "Saving..." : "Save Settings"}
            </Button>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
