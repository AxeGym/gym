// WhatsApp Business API Integration
// This script shows how to integrate with WhatsApp Business API for sending fee reminders

const sendWhatsAppMessage = async (phoneNumber, message) => {
  try {
    // Replace with your WhatsApp Business API credentials
    const WHATSAPP_API_URL = "https://graph.facebook.com/v18.0/YOUR_PHONE_NUMBER_ID/messages"
    const ACCESS_TOKEN = "YOUR_ACCESS_TOKEN"

    const response = await fetch(WHATSAPP_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: phoneNumber,
        type: "text",
        text: {
          body: message,
        },
      }),
    })

    const result = await response.json()
    console.log("WhatsApp message sent:", result)
    return result
  } catch (error) {
    console.error("Error sending WhatsApp message:", error)
    throw error
  }
}

// Fee reminder message template
const createFeeReminderMessage = (memberName, amount, dueDate) => {
  return `Hi ${memberName}! 👋

This is a friendly reminder from FitTrack Pro Gym that your monthly membership fee of $${amount} is due on ${dueDate}.

Please make your payment at your earliest convenience to continue enjoying our services.

You can pay:
💳 At the gym reception
📱 Through our online portal
💰 Via bank transfer

Thank you for being a valued member! 💪

Best regards,
FitTrack Pro Team`
}

// Bulk reminder function
const sendBulkFeeReminders = async (members) => {
  const results = []

  for (const member of members) {
    if (member.feeStatus === "overdue" || member.feeStatus === "due") {
      try {
        const message = createFeeReminderMessage(member.name, member.amount, member.dueDate || "soon")

        const result = await sendWhatsAppMessage(member.phone, message)
        results.push({ member: member.name, success: true, result })

        // Add delay to avoid rate limiting
        await new Promise((resolve) => setTimeout(resolve, 1000))
      } catch (error) {
        results.push({ member: member.name, success: false, error: error.message })
      }
    }
  }

  return results
}

// Export functions for use in the main application
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    sendWhatsAppMessage,
    createFeeReminderMessage,
    sendBulkFeeReminders,
  }
}
