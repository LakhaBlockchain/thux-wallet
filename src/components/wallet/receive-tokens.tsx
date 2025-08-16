"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useWallet } from "@/components/providers/wallet-provider"
import { useToast } from "@/hooks/use-toast"
import { Download, Copy, QrCode } from "lucide-react"
import { QRCodeSVG } from "qrcode.react"

export function ReceiveTokens() {
  const { currentWallet, requestFaucet } = useWallet()
  const { toast } = useToast()
  const [showQR, setShowQR] = useState(true)

  const copyAddress = () => {
    if (currentWallet) {
      navigator.clipboard.writeText(currentWallet.address)
      toast({
        title: "Address Copied",
        description: "Wallet address copied to clipboard.",
      })
    }
  }

  if (!currentWallet) return null

  return (
    <div className="space-y-6">
      <Card className="bg-white/95 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="w-5 h-5" />
            Receive LAK
          </CardTitle>
          <CardDescription>Share your wallet address to receive LAK tokens</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* QR Code */}
          <div className="flex flex-col items-center space-y-4">
            <div className="bg-white p-4 rounded-lg border-2 border-dashed border-gray-300">
              <QRCodeSVG
                value={currentWallet.address}
                size={200}
                bgColor="#ffffff"
                fgColor="#2f1c5f"
                level="M"
                includeMargin={true}
              />
            </div>
            <Button variant="outline" onClick={() => setShowQR(!showQR)} className="flex items-center gap-2">
              <QrCode className="w-4 h-4" />
              {showQR ? "Hide QR Code" : "Show QR Code"}
            </Button>
          </div>

          {/* Address */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Your Wallet Address</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={copyAddress}
                className="flex items-center gap-2 bg-transparent"
              >
                <Copy className="w-4 h-4" />
                Copy
              </Button>
            </div>
            <div className="bg-muted p-4 rounded-lg">
              <p className="font-mono text-sm break-all">{currentWallet.address}</p>
            </div>
          </div>

          {/* Instructions */}
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-blue-800">How to Receive LAK</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-blue-700 space-y-2">
              <p>1. Share your wallet address or QR code with the sender</p>
              <p>2. The sender can use this address to send LAK tokens to your wallet</p>
              <p>3. Transactions will appear in your transaction history once confirmed</p>
              <p>4. Your balance will update automatically when tokens are received</p>
            </CardContent>
          </Card>

          {/* Faucet (for testing) */}
          <Card className="bg-green-50 border-green-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-green-800">Test Tokens</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-green-700 mb-3">
                Need test LAK tokens? Use the faucet to get free tokens for testing.
              </p>
              <Button
                variant="outline"
                className="w-full border-green-300 text-green-700 hover:bg-green-100 bg-transparent"
                onClick={() => requestFaucet(100)}
              >
                Request Test Tokens (100 LAK)
              </Button>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  )
}
