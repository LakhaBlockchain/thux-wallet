"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useWallet } from "@/components/providers/wallet-provider"
import { useToast } from "@/hooks/use-toast"
import { Send, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

export function SendTransaction() {
  const { currentWallet, sendTransaction, isConnected } = useWallet()
  const { toast } = useToast()
  const [isSending, setIsSending] = useState(false)
  const [form, setForm] = useState({
    to: "",
    amount: "",
    gasLimit: "21000",
    gasPrice: "20",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentWallet || !isConnected) return

    const amount = Number.parseFloat(form.amount)
    const balance = Number.parseFloat(currentWallet.balance)

    if (amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount greater than 0.",
        variant: "destructive",
      })
      return
    }

    if (amount > balance) {
      toast({
        title: "Insufficient Balance",
        description: "You do not have enough LAK to complete this transaction.",
        variant: "destructive",
      })
      return
    }

    setIsSending(true)
    try {
      const txHash = await sendTransaction(form.to, form.amount)
      toast({
        title: "Transaction Sent",
        description: `Transaction hash: ${txHash.substring(0, 10)}...`,
      })
      setForm({ to: "", amount: "", gasLimit: "21000", gasPrice: "20" })
    } catch (error) {
      toast({
        title: "Transaction Failed",
        description: "Failed to send transaction. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSending(false)
    }
  }

  const maxAmount = currentWallet ? Number.parseFloat(currentWallet.balance) : 0

  return (
    <Card className="bg-white/95 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Send className="w-5 h-5" />
          Send LAK
        </CardTitle>
        <CardDescription>Send LAK tokens to another wallet address</CardDescription>
      </CardHeader>
      <CardContent>
        {!isConnected && (
          <Alert className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>Please connect to an RPC endpoint to send transactions.</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="recipient">Recipient Address</Label>
            <Input
              id="recipient"
              placeholder="0x..."
              value={form.to}
              onChange={(e) => setForm((prev) => ({ ...prev, to: e.target.value }))}
              required
              disabled={!isConnected}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="amount">Amount (LAK)</Label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Balance: {currentWallet?.balance || "0"} LAK</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setForm((prev) => ({ ...prev, amount: currentWallet?.balance || "0" }))}
                  disabled={!isConnected || !currentWallet}
                >
                  Max
                </Button>
              </div>
            </div>
            <Input
              id="amount"
              type="number"
              step="0.000001"
              placeholder="0.0"
              value={form.amount}
              onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))}
              required
              disabled={!isConnected}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="gas-limit">Gas Limit</Label>
              <Input
                id="gas-limit"
                type="number"
                value={form.gasLimit}
                onChange={(e) => setForm((prev) => ({ ...prev, gasLimit: e.target.value }))}
                disabled={!isConnected}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gas-price">Gas Price (IBE)</Label>
              <Input
                id="gas-price"
                type="number"
                value={form.gasPrice}
                onChange={(e) => setForm((prev) => ({ ...prev, gasPrice: e.target.value }))}
                disabled={!isConnected}
              />
            </div>
          </div>

          {form.amount && form.to && (
            <Card className="bg-muted/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Transaction Preview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Amount:</span>
                  <span className="font-mono">{form.amount} LAK</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>To:</span>
                  <span className="font-mono text-xs">
                    {form.to.substring(0, 10)}...{form.to.substring(form.to.length - 8)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Gas Fee:</span>
                  <span className="font-mono">
                    {((Number.parseInt(form.gasLimit) * Number.parseInt(form.gasPrice)) / 1e9).toFixed(6)} LAK
                  </span>
                </div>
              </CardContent>
            </Card>
          )}

          <Button
            type="submit"
            className="w-full lakha-primary hover:opacity-90"
            disabled={isSending || !isConnected || !form.to || !form.amount}
          >
            {isSending ? "Sending Transaction..." : "Send Transaction"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
