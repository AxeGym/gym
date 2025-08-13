"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, UserPlus, MessageSquare, Download, Trash2, Edit, X } from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { FingerprintScanner } from "@/components/fingerprint-scanner"
import { db } from "@/lib/database"
import type { Member } from "@/lib/supabase"


export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [sendingReminders, setSendingReminders] = useState<number[]>([])
  const [editingFeeStatus, setEditingFeeStatus] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  const [showAddMember, setShowAddMember] = useState(false)
  const [newMember, setNewMember] = useState({
    name: "",
    phone: "",
    email: "",
    amount: "",
    feeStatus: "paid" as "paid" | "unpaid", // Default to paid
    fingerprintData: null as string | null,
    skipFingerprint: false,
  })

  // Load members on component mount
  useEffect(() => {
    loadMembers()
  }, [])

  const loadMembers = async () => {
    setLoading(true)
    const data = await db.getMembers()
    setMembers(data)
    setLoading(false)
  }

  const handleFingerprintSuccess = (fingerprintData: string) => {
    setNewMember((prev) => ({ ...prev, fingerprintData }))
  }

  const handleFingerprintError = (error: string) => {
    console.error("Fingerprint error:", error)
  }

  const sendWhatsAppReminder = async (memberId: number, memberName: string, phone: string) => {
    setSendingReminders((prev) => [...prev, memberId])

    // Simulate WhatsApp API call
    await new Promise((resolve) => setTimeout(resolve, 2000))

    setSendingReminders((prev) => prev.filter((id) => id !== memberId))
    toast.success(`Fee reminder sent to ${memberName} via WhatsApp!`)
  }

  const updateFeeStatus = async (memberId: number, newStatus: "paid" | "due" | "overdue" | "unpaid") => {
    const updatedMember = await db.updateMemberFeeStatus(memberId, newStatus)
    if (updatedMember) {
      setMembers((prev) => prev.map((m) => (m.id === memberId ? updatedMember : m)))
      setEditingFeeStatus(null)
    }
  }

  const addMember = async () => {
    if (!newMember.name || !newMember.phone || !newMember.amount) {
      toast.error("Please fill in all required fields")
      return
    }

    // Only require fingerprint if not skipping for testing
    if (!newMember.skipFingerprint && !newMember.fingerprintData) {
      toast.error("Please register fingerprint or enable 'Skip for Testing'")
      return
    }

    const memberData = {
      // Remove the member_id generation from here - let the database service handle it
      name: newMember.name,
      phone: newMember.phone,
      email: newMember.email || undefined,
      fee_status: newMember.feeStatus,
      last_payment: newMember.feeStatus === "paid" ? new Date().toISOString().split("T")[0] : null,
      monthly_amount: Number.parseInt(newMember.amount),
      join_date: new Date().toISOString().split("T")[0],
      fingerprint_data: newMember.skipFingerprint
        ? `TEST_FP_${Date.now()}` // Generate test fingerprint ID
        : newMember.fingerprintData,
      is_active: true,
    }

    const result = await db.addMember(memberData)
    if (result) {
      setMembers((prev) => [result, ...prev])
      setNewMember({
        name: "",
        phone: "",
        email: "",
        amount: "",
        feeStatus: "paid",
        fingerprintData: null,
        skipFingerprint: false,
      })
      setShowAddMember(false)
      toast.success(`${result.name} added successfully!`)
    }
  }

  const deleteMember = async (id: number, name: string) => {
    if (confirm(`Are you sure you want to remove ${name}?`)) {
      const success = await db.deleteMember(id)
      if (success) {
        setMembers((prev) => prev.filter((m) => m.id !== id))
      }
    }
  }

  const handleExportMembers = async () => {
    try {
      const data = await db.exportAllData()
      if (data) {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `gym_data_${new Date().toISOString().split("T")[0]}.json`
        a.click()
        URL.revokeObjectURL(url)
        toast.success("Data exported successfully!")
      }
    } catch (error) {
      toast.error("Failed to export data.")
    }
  }

  const filteredMembers = members.filter(
    (member) =>
      member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.member_id.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const unpaidCount = members.filter((m) => m.fee_status === "unpaid").length
  const dueCount = members.filter((m) => m.fee_status === "due").length
  const overdueCount = members.filter((m) => m.fee_status === "overdue").length

  const getFeeStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-500"
      case "unpaid":
        return "bg-gray-500"
      case "due":
        return "bg-orange-500"
      case "overdue":
        return "bg-red-500"
      default:
        return "bg-gray-500"
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-blue-600 dark:text-blue-300">Loading members...</p>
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
              <h1 className="text-4xl font-bold text-blue-900 dark:text-blue-100 mb-2">Member Management</h1>
              <p className="text-blue-600 dark:text-blue-300">Manage members and fee payments</p>
            </div>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                onClick={handleExportMembers}
                className="bg-transparent dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
              <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => setShowAddMember(true)}>
                <UserPlus className="mr-2 h-4 w-4" />
                Add Member
              </Button>
            </div>
          </div>
        </motion.div>

       
        

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8"
        >
          <Card className="border-blue-200 dark:border-gray-700 bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Total Members</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{members.length}</div>
            </CardContent>
          </Card>

          <Card className="border-green-200 dark:border-gray-700 bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Fees Paid</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{members.filter((m) => m.fee_status === "paid").length}</div>
            </CardContent>
          </Card>

          <Card className="border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-500 to-gray-600 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Unpaid</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{unpaidCount}</div>
            </CardContent>
          </Card>

          <Card className="border-orange-200 dark:border-gray-700 bg-gradient-to-r from-orange-500 to-orange-600 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Fees Due</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{dueCount}</div>
            </CardContent>
          </Card>

          <Card className="border-red-200 dark:border-gray-700 bg-gradient-to-r from-red-500 to-red-600 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Overdue</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{overdueCount}</div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Member List */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="border-blue-200 dark:border-gray-700 shadow-lg bg-white dark:bg-gray-900">
            <CardHeader>
              <CardTitle className="text-blue-900 dark:text-blue-100">Members List</CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400">
                Manage member information and payments - Click on fee status to update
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
              {filteredMembers.length === 0 ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <p>No members found. Add your first member to get started!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredMembers.map((member, index) => (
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
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {member.member_id} • {member.phone}
                          </p>
                          <div className="flex items-center space-x-2">
                            <p className="text-xs text-gray-400 dark:text-gray-500">Joined: {member.join_date}</p>
                            {member.fingerprint_data?.startsWith("TEST_FP_") && (
                              <Badge
                                variant="outline"
                                className="text-xs bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 text-yellow-600 dark:text-yellow-400"
                              >
                                Test Mode
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            PKR {member.monthly_amount.toLocaleString()}/month
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Last: {member.last_payment ? new Date(member.last_payment).toLocaleDateString() : "Never"}
                          </p>
                        </div>

                        {/* Fee Status with Edit Functionality */}
                        <div className="flex items-center space-x-2">
                          {editingFeeStatus === member.id ? (
                            <div className="flex items-center space-x-2">
                              <Select
                                defaultValue={member.fee_status}
                                onValueChange={(value) => updateFeeStatus(member.id, value as any)}
                              >
                                <SelectTrigger className="w-32 h-8 text-xs">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="paid">Paid</SelectItem>
                                  <SelectItem value="unpaid">Unpaid</SelectItem>
                                  <SelectItem value="due">Due</SelectItem>
                                  <SelectItem value="overdue">Overdue</SelectItem>
                                </SelectContent>
                              </Select>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setEditingFeeStatus(null)}
                                className="h-8 w-8 p-0"
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          ) : (
                            <div className="flex items-center space-x-2">
                              <Badge
                                variant="secondary"
                                className={`cursor-pointer hover:opacity-80 ${getFeeStatusColor(member.fee_status)}`}
                                onClick={() => setEditingFeeStatus(member.id)}
                              >
                                {member.fee_status}
                              </Badge>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setEditingFeeStatus(member.id)}
                                className="h-8 w-8 p-0"
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                            </div>
                          )}
                        </div>

                        <div className="flex space-x-2">
                          {(member.fee_status === "overdue" ||
                            member.fee_status === "due" ||
                            member.fee_status === "unpaid") && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => sendWhatsAppReminder(member.id, member.name, member.phone)}
                              disabled={sendingReminders.includes(member.id)}
                              className="border-green-500 text-green-600 hover:bg-green-50 dark:border-green-400 dark:text-green-400 dark:hover:bg-green-900/20"
                            >
                              <MessageSquare className="mr-1 h-3 w-3" />
                              {sendingReminders.includes(member.id) ? "Sending..." : "Remind"}
                            </Button>
                          )}

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => deleteMember(member.id, member.name)}
                            className="border-red-500 text-red-600 hover:bg-red-50 dark:border-red-400 dark:text-red-400 dark:hover:bg-red-900/20"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Add Member Dialog */}
        <Dialog open={showAddMember} onOpenChange={setShowAddMember}>
          <DialogContent className="sm:max-w-md bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700">
            <DialogHeader>
              <DialogTitle className="text-blue-900 dark:text-blue-100">Add New Member</DialogTitle>
              <DialogDescription className="text-gray-600 dark:text-gray-400">
                Register a new gym member {!newMember.skipFingerprint && "with fingerprint authentication"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-gray-900 dark:text-gray-100">
                  Full Name *
                </Label>
                <Input
                  id="name"
                  value={newMember.name}
                  onChange={(e) => setNewMember((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter member's full name"
                  className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100"
                />
              </div>
              <div>
                <Label htmlFor="phone" className="text-gray-900 dark:text-gray-100">
                  Phone Number *
                </Label>
                <Input
                  id="phone"
                  value={newMember.phone}
                  onChange={(e) => setNewMember((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="+1234567890"
                  className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100"
                />
              </div>
              <div>
                <Label htmlFor="email" className="text-gray-900 dark:text-gray-100">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={newMember.email}
                  onChange={(e) => setNewMember((prev) => ({ ...prev, email: e.target.value }))}
                  placeholder="member@example.com"
                  className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100"
                />
              </div>
              <div>
                <Label htmlFor="amount" className="text-gray-900 dark:text-gray-100">
                  Monthly Fee *
                </Label>
                <Input
                  id="amount"
                  type="number"
                  value={newMember.amount}
                  onChange={(e) => setNewMember((prev) => ({ ...prev, amount: e.target.value }))}
                  placeholder="5000"
                  className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100"
                />
              </div>

              {/* Fee Status Selection */}
              <div>
                <Label htmlFor="fee-status" className="text-gray-900 dark:text-gray-100">
                  Initial Fee Status *
                </Label>
                <Select
                  value={newMember.feeStatus}
                  onValueChange={(value) => setNewMember((prev) => ({ ...prev, feeStatus: value as any }))}
                >
                  <SelectTrigger className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="paid">Paid (Member has paid fee)</SelectItem>
                    <SelectItem value="unpaid">Unpaid (Member hasn't paid yet)</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Select "Paid" if member paid during registration, "Unpaid" if payment is pending
                </p>
              </div>

              {/* Testing Mode Toggle */}
              <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                <div>
                  <Label
                    htmlFor="skip-fingerprint"
                    className="text-sm font-medium text-yellow-800 dark:text-yellow-200"
                  >
                    Skip Fingerprint (Testing Mode)
                  </Label>
                  <p className="text-xs text-yellow-600 dark:text-yellow-300">
                    Enable this to add members without fingerprint scanner
                  </p>
                </div>
                <Switch
                  id="skip-fingerprint"
                  checked={newMember.skipFingerprint}
                  onCheckedChange={(checked) => setNewMember((prev) => ({ ...prev, skipFingerprint: checked }))}
                />
              </div>

              {/* Fingerprint Scanner - only show if not skipping */}
              {!newMember.skipFingerprint && (
                <div>
                  <FingerprintScanner
                    mode="register"
                    onSuccess={handleFingerprintSuccess}
                    onError={handleFingerprintError}
                  />
                  {newMember.fingerprintData && (
                    <div className="mt-2 p-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded text-xs text-green-600 dark:text-green-400">
                      ✓ Fingerprint registered: {newMember.fingerprintData}
                    </div>
                  )}
                </div>
              )}

              {/* Test Mode Confirmation */}
              {newMember.skipFingerprint && (
                <div className="p-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded text-xs text-blue-600 dark:text-blue-400">
                  ✓ Test mode enabled - Member will be added with a test fingerprint ID
                </div>
              )}

              <div className="flex space-x-2 pt-4">
                <Button
                  onClick={() => setShowAddMember(false)}
                  variant="outline"
                  className="flex-1 bg-transparent dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  Cancel
                </Button>
                <Button onClick={addMember} className="flex-1 bg-blue-600 hover:bg-blue-700">
                  Add Member
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
