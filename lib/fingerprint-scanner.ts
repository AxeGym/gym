"use client"

// Real fingerprint scanner detection using WebUSB API
export class FingerprintScanner {
  private device: USBDevice | null = null
  private isConnected = false

  async detectDevice(): Promise<boolean> {
    try {
      // Check if WebUSB is supported
      if (!navigator.usb) {
        throw new Error("WebUSB not supported in this browser")
      }

      // Common fingerprint scanner vendor IDs
      const fingerprintVendorIds = [
        0x2808, // Elan Microelectronics
        0x27c6, // Shenzhen Goodix Technology
        0x138a, // Validity Sensors
        0x06cb, // Synaptics
        0x0483, // STMicroelectronics
        0x1c7a, // LighTuning Technology
      ]

      // Get all connected USB devices
      const devices = await navigator.usb.getDevices()

      // Check for fingerprint scanners
      const fingerprintDevice = devices.find((device) => fingerprintVendorIds.includes(device.vendorId))

      if (fingerprintDevice) {
        this.device = fingerprintDevice
        this.isConnected = true
        return true
      }

      // Try to request device access
      try {
        const requestedDevice = await navigator.usb.requestDevice({
          filters: fingerprintVendorIds.map((vendorId) => ({ vendorId })),
        })

        if (requestedDevice) {
          this.device = requestedDevice
          this.isConnected = true
          return true
        }
      } catch (requestError) {
        // User cancelled or no device found
        console.log("No fingerprint scanner selected or found")
      }

      return false
    } catch (error) {
      console.error("Fingerprint scanner detection error:", error)
      return false
    }
  }

  async connect(): Promise<boolean> {
    if (!this.device) {
      return false
    }

    try {
      await this.device.open()
      if (this.device.configuration === null) {
        await this.device.selectConfiguration(1)
      }
      await this.device.claimInterface(0)
      this.isConnected = true
      return true
    } catch (error) {
      console.error("Failed to connect to fingerprint scanner:", error)
      this.isConnected = false
      return false
    }
  }

  async disconnect(): Promise<void> {
    if (this.device && this.isConnected) {
      try {
        await this.device.releaseInterface(0)
        await this.device.close()
      } catch (error) {
        console.error("Error disconnecting fingerprint scanner:", error)
      }
    }
    this.isConnected = false
    this.device = null
  }

  isDeviceConnected(): boolean {
    return this.isConnected && this.device !== null
  }

  async scanFingerprint(): Promise<string> {
    if (!this.isConnected || !this.device) {
      throw new Error("Fingerprint scanner not connected")
    }

    // Simulate fingerprint scanning process
    // In real implementation, this would communicate with the actual device
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Generate a unique fingerprint template
        const template = `FP_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        resolve(template)
      }, 3000)
    })
  }
}

// Singleton instance
export const fingerprintScanner = new FingerprintScanner()
