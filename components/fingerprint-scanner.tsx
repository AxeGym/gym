"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Fingerprint, AlertCircle, CheckCircle, Loader2, Usb } from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { fingerprintScanner } from "@/lib/fingerprint-scanner"

interface FingerprintScannerProps {
  mode: "register" | "authenticate"
  onSuccess?: (fingerprintData: string, memberData?: any) => void
  onError?: (error: string) => void
  disabled?: boolean
}

export function FingerprintScanner({ mode, onSuccess, onError, disabled }: FingerprintScannerProps) {
  const [isScanning, setIsScanning] = useState(false)
  const [deviceStatus, setDeviceStatus] = useState<"idle" | "detecting" | "connecting" | "connected" | "error">("idle")
  const [scanResult, setScanResult] = useState<"success" | "failed" | "not_found" | null>(null)
  const [errorMessage, setErrorMessage] = useState<string>("")

  useEffect(() => {
    // Check for device on component mount
    checkDevice()
  }, [])

  const checkDevice = async () => {
    setDeviceStatus("detecting")
    try {
      const deviceFound = await fingerprintScanner.detectDevice()
      if (deviceFound) {
        setDeviceStatus("connected")
        setErrorMessage("")
      } else {
        setDeviceStatus("error")
        setErrorMessage("No fingerprint scanner detected. Please connect a compatible device.")
      }
    } catch (error) {
      setDeviceStatus("error")
      setErrorMessage("Failed to detect fingerprint scanner. Please check browser compatibility.")
    }
  }

  const handleScan = async () => {
    if (disabled) return

    setIsScanning(true)
    setScanResult(null)
    setErrorMessage("")

    try {
      // First check if device is still connected
      if (!fingerprintScanner.isDeviceConnected()) {
        setDeviceStatus("connecting")
        const connected = await fingerprintScanner.connect()
        if (!connected) {
          throw new Error("DEVICE_NOT_CONNECTED")
        }
        setDeviceStatus("connected")
      }

      // Perform fingerprint scan
      const fingerprintData = await fingerprintScanner.scanFingerprint()

      if (mode === "register") {
        setScanResult("success")
        onSuccess?.(fingerprintData)
        toast.success("Fingerprint registered successfully!")
      } else {
        // In authenticate mode, we would check against stored fingerprints
        // For now, we'll simulate this
        setScanResult("not_found")
        onError?.("No matching fingerprint found in database")
        toast.error("Fingerprint not recognized. Member not found.")
      }
    } catch (error) {
      setDeviceStatus("error")
      let errorMsg = "Unknown error occurred"

      if (error.message === "DEVICE_NOT_CONNECTED") {
        errorMsg = "Fingerprint scanner not connected. Please check device connection."
      } else if (error.message === "WebUSB not supported in this browser") {
        errorMsg = "Your browser doesn't support fingerprint scanners. Please use Chrome or Edge."
      } else if (error.message.includes("No device selected")) {
        errorMsg = "No fingerprint scanner selected. Please connect and select a device."
      } else {
        errorMsg = "Failed to scan fingerprint. Please try again."
      }

      setErrorMessage(errorMsg)
      setScanResult("failed")
      onError?.(errorMsg)
      toast.error(errorMsg)
    } finally {
      setIsScanning(false)
    }
  }

  const getStatusIcon = () => {
    if (isScanning) return <Loader2 className="h-5 w-5 animate-spin" />
    if (deviceStatus === "error") return <AlertCircle className="h-5 w-5 text-red-500" />
    if (deviceStatus === "detecting") return <Usb className="h-5 w-5 text-yellow-500 animate-pulse" />
    if (scanResult === "success") return <CheckCircle className="h-5 w-5 text-green-500" />
    return <Fingerprint className="h-5 w-5" />
  }

  const getStatusText = () => {
    if (isScanning) {
      if (deviceStatus === "connecting") return "Connecting to scanner..."
      if (deviceStatus === "connected") return "Place finger on scanner..."
      return "Scanning..."
    }
    if (deviceStatus === "detecting") return "Detecting Scanner..."
    if (deviceStatus === "error") return "Scanner Error"
    if (scanResult === "success") return "Scan Successful"
    if (scanResult === "not_found") return "Not Found"
    if (scanResult === "failed") return "Scan Failed"
    return mode === "register" ? "Register Fingerprint" : "Scan Fingerprint"
  }

  const getButtonVariant = () => {
    if (deviceStatus === "error" || scanResult === "failed" || scanResult === "not_found") {
      return "destructive"
    }
    if (scanResult === "success") return "default"
    return "default"
  }

  const canScan = deviceStatus === "connected" && !isScanning && !disabled

  return (
    <Card className="border-blue-200 dark:border-gray-700 bg-white dark:bg-gray-900">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium text-blue-900 dark:text-blue-100">
          {mode === "register" ? "Fingerprint Registration" : "Fingerprint Authentication"}
        </CardTitle>
        <CardDescription className="text-xs text-gray-600 dark:text-gray-400">
          {mode === "register"
            ? "Register a new fingerprint for this member"
            : "Scan fingerprint to authenticate member"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <motion.div whileHover={{ scale: canScan ? 1.02 : 1 }} whileTap={{ scale: canScan ? 0.98 : 1 }}>
          <Button onClick={handleScan} disabled={!canScan} variant={getButtonVariant()} className="w-full" size="lg">
            {getStatusIcon()}
            <span className="ml-2">{getStatusText()}</span>
          </Button>
        </motion.div>

        {/* Device Status Indicator */}
        <div className="flex items-center justify-center space-x-2">
          <div
            className={`w-2 h-2 rounded-full ${
              deviceStatus === "connected"
                ? "bg-green-500"
                : deviceStatus === "detecting" || deviceStatus === "connecting"
                  ? "bg-yellow-500 animate-pulse"
                  : deviceStatus === "error"
                    ? "bg-red-500"
                    : "bg-gray-300"
            }`}
          />
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {deviceStatus === "connected"
              ? "Scanner Ready"
              : deviceStatus === "detecting"
                ? "Detecting Device..."
                : deviceStatus === "connecting"
                  ? "Connecting..."
                  : deviceStatus === "error"
                    ? "Scanner Error"
                    : "Scanner Idle"}
          </span>
        </div>

        {/* Error Message */}
        {errorMessage && (
          <div className="p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-xs text-red-600 dark:text-red-400">
            {errorMessage}
          </div>
        )}

        {/* Retry Button for Device Detection */}
        {deviceStatus === "error" && (
          <Button
            onClick={checkDevice}
            variant="outline"
            size="sm"
            className="w-full text-xs bg-transparent dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <Usb className="h-3 w-3 mr-1" />
            Retry Device Detection
          </Button>
        )}

        {/* Instructions */}
        {!isScanning && deviceStatus === "connected" && (
          <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
            {mode === "register" ? "Click to register a new fingerprint" : "Click to scan and authenticate member"}
          </div>
        )}

        {/* Browser Compatibility Note */}
        {deviceStatus === "error" && errorMessage.includes("browser") && (
          <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
            <p>Supported browsers: Chrome, Edge, Opera</p>
            <p>Make sure to allow USB device access</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
