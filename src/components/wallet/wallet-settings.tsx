"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { useWallet } from "@/components/providers/wallet-provider"
import { useToast } from "@/hooks/use-toast"
import { Settings, Shield, Download, Trash2, Eye, EyeOff, Copy, AlertTriangle } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export function WalletSettings() {
  const { currentWallet, wallets, selectWallet } = useWallet()
  const { toast } = useToast()
  const [showPrivateKey, setShowPrivateKey] = useState(false)
  const [autoLock, setAutoLock] = useState(true)
  const [lockTimeout, setLockTimeout] = useState("15")

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: "Copied!",
      description: `${label} copied to clipboard.`,
    })
  }

  const exportWallet = () => {
    if (!currentWallet) return

    const walletData = {
      name: currentWallet.name,
      address: currentWallet.address,
      privateKey: currentWallet.privateKey,
      exportedAt: new Date().toISOString(),
    }

    const dataStr = JSON.stringify(walletData, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)

    const link = document.createElement("a")
    link.href = url
    link.download = `${currentWallet.name.replace(/\s+/g, "_")}_wallet.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    toast({
      title: "Wallet Exported",
      description: "Wallet data has been downloaded as a JSON file.",
    })
  }

  const deleteWallet = () => {
    if (!currentWallet) return

    const updatedWallets = wallets.filter((w) => w.id !== currentWallet.id)
    localStorage.setItem("lakha-wallets", JSON.stringify(updatedWallets))
    localStorage.removeItem("lakha-current-wallet")

    toast({
      title: "Wallet Deleted",
      description: "Wallet has been permanently deleted.",
      variant: "destructive",
    })

    // Reload the page to reset state
    window.location.reload()
  }

  if (!currentWallet) return null

  return (
    <div className="space-y-6">
      {/* Wallet Management */}
      <Card className="bg-white/95 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Wallet Management
          </CardTitle>
          <CardDescription>Manage your wallet settings and preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Current Wallet Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Current Wallet</h3>
            <div className="bg-muted p-4 rounded-lg space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-medium">{currentWallet.name}</span>
                <Badge variant="outline">Active</Badge>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Address</span>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(currentWallet.address, "Address")}>
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
                <p className="font-mono text-sm break-all">{currentWallet.address}</p>
              </div>
              <div className="text-sm text-muted-foreground">
                Created: {new Date(currentWallet.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>

          {/* Switch Wallet */}
          {wallets.length > 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Switch Wallet</h3>
              <div className="space-y-2">
                {wallets
                  .filter((w) => w.id !== currentWallet.id)
                  .map((wallet) => (
                    <div key={wallet.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{wallet.name}</p>
                        <p className="text-sm text-muted-foreground font-mono">
                          {wallet.address.substring(0, 10)}...{wallet.address.substring(wallet.address.length - 8)}
                        </p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => selectWallet(wallet.id)}>
                        Switch
                      </Button>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Security Settings */}
      <Card className="bg-white/95 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Security Settings
          </CardTitle>
          <CardDescription>Configure security options for your wallet</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Private Key Management */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Private Key</h3>
            <div className="space-y-3">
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
              <div className="bg-muted p-3 rounded font-mono text-sm break-all">
                {showPrivateKey ? currentWallet.privateKey : "•".repeat(64)}
              </div>
              <p className="text-xs text-muted-foreground">Keep your private key secure. Never share it with anyone.</p>
            </div>
          </div>

          {/* Auto-lock Settings */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Auto-lock</h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Enable auto-lock</p>
                <p className="text-sm text-muted-foreground">Automatically lock wallet after period of inactivity</p>
              </div>
              <Switch checked={autoLock} onCheckedChange={setAutoLock} />
            </div>
            {autoLock && (
              <div className="space-y-2">
                <Label htmlFor="lock-timeout">Lock timeout (minutes)</Label>
                <Input
                  id="lock-timeout"
                  type="number"
                  value={lockTimeout}
                  onChange={(e) => setLockTimeout(e.target.value)}
                  className="w-32"
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Backup & Export */}
      <Card className="bg-white/95 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="w-5 h-5" />
            Backup & Export
          </CardTitle>
          <CardDescription>Export your wallet data for backup purposes</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
            <p className="text-sm text-blue-800 mb-3">
              Export your wallet data to create a backup. Store this file securely and never share it with anyone.
            </p>
            <Button onClick={exportWallet} className="w-full">
              <Download className="w-4 h-4 mr-2" />
              Export Wallet
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="bg-white/95 backdrop-blur-sm border-red-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="w-5 h-5" />
            Danger Zone
          </CardTitle>
          <CardDescription>Irreversible actions that will permanently affect your wallet</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
            <p className="text-sm text-red-800 mb-3">
              Deleting your wallet will permanently remove it from this device. Make sure you have backed up your
              private key.
            </p>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Wallet
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete your wallet "{currentWallet.name}" from
                    this device. Make sure you have backed up your private key.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={deleteWallet} className="bg-red-600 hover:bg-red-700">
                    Delete Wallet
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
