"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useWallet } from "@/components/providers/wallet-provider"
import { RPCSelector } from "./rpc-selector"
import { SendTransaction } from "./send-transaction"
import { ReceiveTokens } from "./receive-tokens"
import { TransactionHistory } from "./transaction-history"
import { WalletSettings } from "./wallet-settings"
import { Wallet, Send, Download, History, Settings, RefreshCw, Copy, Eye, EyeOff } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export function WalletDashboard() {
  const { currentWallet, isConnected, refreshBalance } = useWallet()
  const { toast } = useToast()
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [showPrivateKey, setShowPrivateKey] = useState(false)

  useEffect(() => {
    if (currentWallet) {
      refreshBalance()
    }
  }, [currentWallet])

  const handleRefreshBalance = async () => {
    setIsRefreshing(true)
    try {
      await refreshBalance()
      toast({
        title: "Balance Updated",
        description: "Your wallet balance has been refreshed.",
      })
    } finally {
      setIsRefreshing(false)
    }
  }

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: "Copied!",
      description: `${label} copied to clipboard.`,
    })
  }

  if (!currentWallet) return null

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-white">
          <div>
            <h1 className="text-3xl font-bold">Lakha Wallet</h1>
            <p className="opacity-90">{currentWallet.name}</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant={isConnected ? "default" : "destructive"} className="px-3 py-1">
              {isConnected ? "Connected" : "Disconnected"}
            </Badge>
            <RPCSelector />
          </div>
        </div>

        {/* Balance Card */}
        <Card className="bg-white/95 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">Balance</CardTitle>
                <CardDescription>Your current LAK balance</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={handleRefreshBalance} disabled={isRefreshing}>
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-4xl font-bold text-[#2f1c5f]">
                {Number.parseFloat(currentWallet.balance).toLocaleString()} LAK
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Wallet Address</span>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(currentWallet.address, "Address")}>
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
                <div className="font-mono text-sm bg-muted p-2 rounded break-all">{currentWallet.address}</div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Private Key</span>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setShowPrivateKey(!showPrivateKey)}>
                      {showPrivateKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(currentWallet.privateKey, "Private Key")}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="font-mono text-sm bg-muted p-2 rounded break-all">
                  {showPrivateKey ? currentWallet.privateKey : "•".repeat(64)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Tabs */}
        <Tabs defaultValue="dashboard" className="w-full">
          <TabsList className="grid w-full grid-cols-5 bg-white/95 backdrop-blur-sm">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <Wallet className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="send" className="flex items-center gap-2">
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </TabsTrigger>
            <TabsTrigger value="receive" className="flex items-center gap-2">
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Receive</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <History className="w-4 h-4" />
              <span className="hidden sm:inline">History</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Settings</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-white/95 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button className="w-full lakha-primary hover:opacity-90" size="lg">
                    <Send className="w-4 h-4 mr-2" />
                    Send LAK
                  </Button>
                  <Button variant="outline" className="w-full bg-transparent" size="lg">
                    <Download className="w-4 h-4 mr-2" />
                    Receive LAK
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-white/95 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Wallet Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Created</span>
                    <span>{new Date(currentWallet.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Network</span>
                    <Badge variant="outline">Lakha</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status</span>
                    <Badge variant={isConnected ? "default" : "destructive"}>
                      {isConnected ? "Online" : "Offline"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="send">
            <SendTransaction />
          </TabsContent>

          <TabsContent value="receive">
            <ReceiveTokens />
          </TabsContent>

          <TabsContent value="history">
            <TransactionHistory />
          </TabsContent>

          <TabsContent value="settings">
            <WalletSettings />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
