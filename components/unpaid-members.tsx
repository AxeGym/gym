"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AlertTriangle, MessageSquare } from "lucide-react"
import { motion } from "framer-motion"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { db } from "@/lib/database"
import type { Member } from "@/lib/supabase"
import { toast } from "sonner"

export function UnpaidMembers() {
  const [unpaidMembers, setUnpaidMembers] = useState<Member[]>([])
  const [selectedMember, setSelectedMember] = useState<Member | null>(null)
  const [showDetails, setShowDetails] = useState(false)
  const [sendingReminder, setSendingReminder] = useState<number | null>(null)

  useEffect(() => {
    loadUnpaidMembers()
  }, [])

  const loadUnpaidMembers = async () => {
    const members = await db.getMembers()
    const unpaid = members.filter((m) => m.fee_status === "unpaid" || m.fee_status === "overdue")
    setUnpaidMembers(unpaid)
  }

  const handleViewDetails = (member: Member) => {
    setSelectedMember(member)
    setShowDetails(true)
  }

  const sendReminder = (member: Member) => {
    if (!member.phone) {
      toast.error("No phone number found for this member.")
      return
    }

    const phone = member.phone.startsWith("0")
      ? "92" + member.phone.slice(1)
      : member.phone

    const message = encodeURIComponent(
      `Hello ${member.name}, your gym fee of PKR ${member.monthly_amount} is unpaid. Please clear your dues to avoid disruption.`
    )

    const url = `https://wa.me/${phone}?text=${message}`
    window.open(url, "_blank")
  }

  return (
    <>
      <Card className="border-red-200 dark:border-gray-700 shadow-lg bg-white dark:bg-gray-900">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-900 dark:text-red-100">
            <AlertTriangle className="h-5 w-5" />
            Unpaid Members
          </CardTitle>
          <CardDescription className="text-gray-600 dark:text-gray-400">
            Members who haven't paid their fees yet
          </CardDescription>
        </CardHeader>
        <CardContent>
          {unpaidMembers.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <p>All members have paid their fees! 🎉</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {unpaidMembers.slice(0, 10).map((member, index) => (
                <motion.div
                  key={member.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors cursor-pointer"
                  onClick={() => handleViewDetails(member)}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-red-100 dark:bg-red-800 rounded-full flex items-center justify-center">
                      <span className="text-red-600 dark:text-red-400 font-semibold text-sm">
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
                  <div className="flex items-center space-x-2">
                    <Badge
                      variant="destructive"
                      className={member.fee_status === "unpaid" ? "bg-gray-500" : "bg-red-500"}
                    >
                      {member.fee_status}
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation()
                        sendReminder(member)
                      }}
                      disabled={sendingReminder === member.id}
                      className="border-green-500 text-green-600 hover:bg-green-50 dark:border-green-400 dark:text-green-400 dark:hover:bg-green-900/20"
                    >
                      <MessageSquare className="h-3 w-3 mr-1" />
                      {sendingReminder === member.id ? "Sending..." : "Remind"}
                    </Button>
                  </div>
                </motion.div>
              ))}
              {unpaidMembers.length > 10 && (
                <div className="text-center pt-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    +{unpaidMembers.length - 10} more unpaid members
                  </p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Member Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="sm:max-w-md bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-blue-900 dark:text-blue-100">Member Details</DialogTitle>
            <DialogDescription className="text-gray-600 dark:text-gray-400">
              Payment information for {selectedMember?.name}
            </DialogDescription>
          </DialogHeader>
          {selectedMember && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-900 dark:text-gray-100">Name</label>
                  <p className="text-gray-600 dark:text-gray-400">{selectedMember.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-900 dark:text-gray-100">Member ID</label>
                  <p className="text-gray-600 dark:text-gray-400">{selectedMember.member_id}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-900 dark:text-gray-100">Phone</label>
                  <p className="text-gray-600 dark:text-gray-400">{selectedMember.phone}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-900 dark:text-gray-100">Monthly Fee</label>
                  <p className="text-gray-600 dark:text-gray-400">PKR {selectedMember.monthly_amount}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-900 dark:text-gray-100">Join Date</label>
                  <p className="text-gray-600 dark:text-gray-400">{selectedMember.join_date}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-900 dark:text-gray-100">Fee Status</label>
                  <Badge
                    variant="destructive"
                    className={selectedMember.fee_status === "unpaid" ? "bg-gray-500" : "bg-red-500"}
                  >
                    {selectedMember.fee_status}
                  </Badge>
                </div>
              </div>
              <div className="flex space-x-2 pt-4">
                <Button
                  onClick={() => sendReminder(selectedMember)}
                  disabled={sendingReminder === selectedMember.id}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  <MessageSquare className="mr-2 h-4 w-4" />
                  {sendingReminder === selectedMember.id ? "Sending..." : "Send Reminder"}
                </Button>
                <Button
                  onClick={() => setShowDetails(false)}
                  variant="outline"
                  className="flex-1 bg-transparent dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
