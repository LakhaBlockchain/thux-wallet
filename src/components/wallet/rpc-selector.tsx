"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { useWallet } from "@/components/providers/wallet-provider"
import { Plus } from "lucide-react"

export function RPCSelector() {
  const { rpcEndpoints, currentRPC, isConnected, switchRPC, addCustomRPC } = useWallet()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [customRPC, setCustomRPC] = useState({ name: "", url: "" })

  const handleRPCChange = (rpcUrl: string) => {
    switchRPC(rpcUrl)
  }

  const handleAddCustomRPC = (e: React.FormEvent) => {
    e.preventDefault()
    if (customRPC.name.trim() && customRPC.url.trim()) {
      addCustomRPC(customRPC.name, customRPC.url)
      setCustomRPC({ name: "", url: "" })
      setIsDialogOpen(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Select value={currentRPC?.url || ""} onValueChange={handleRPCChange}>
        <SelectTrigger className="w-[290px] bg-white/95">
          <SelectValue placeholder="Select RPC" />
        </SelectTrigger>
        <SelectContent>
          {rpcEndpoints.map((rpc) => (
            <SelectItem key={rpc.url} value={rpc.url}>
              <div className="flex items-center justify-between w-full">
                <span>{rpc.name}</span>
                {currentRPC?.url === rpc.url && (
                  <Badge variant={isConnected ? "default" : "destructive"} className="ml-2 text-xs">
                    {isConnected ? "Connected" : "Disconnected"}
                  </Badge>
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="bg-white/95">
            <Plus className="w-4 h-4" />
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Custom RPC</DialogTitle>
            <DialogDescription>Add a custom RPC endpoint to connect to different Lakha networks.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddCustomRPC} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="rpc-name">RPC Name</Label>
              <Input
                id="rpc-name"
                placeholder="My Custom RPC"
                value={customRPC.name}
                onChange={(e) => setCustomRPC((prev) => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rpc-url">RPC URL</Label>
              <Input
                id="rpc-url"
                placeholder="https://my-rpc.example.com"
                value={customRPC.url}
                onChange={(e) => setCustomRPC((prev) => ({ ...prev, url: e.target.value }))}
                required
              />
            </div>
            <Button type="submit" className="w-full">
              Add RPC
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
