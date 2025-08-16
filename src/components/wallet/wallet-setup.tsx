"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useWallet } from "@/components/providers/wallet-provider"
import { RPCSelector } from "./rpc-selector"
import { Wallet, Plus, Download, AlertTriangle } from "lucide-react"

export function WalletSetup() {
  const { createWallet, importWallet, recoverWallet } = useWallet()
  const [isCreating, setIsCreating] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [isRecovering, setIsRecovering] = useState(false)
  const [storyWarning, setStoryWarning] = useState<any>(null)
  const [showForceConfirm, setShowForceConfirm] = useState(false)

  const [createForm, setCreateForm] = useState({
    story: "",
    name: "",
  })

  const [importForm, setImportForm] = useState({
    address: "",
    name: "",
  })

  const [recoverForm, setRecoverForm] = useState({
    mnemonic: "",
    name: "",
  })

  const handleCreateWallet = async (e: React.FormEvent, force = false) => {
    e.preventDefault()
    if (!createForm.story.trim() || !createForm.name.trim()) return

    setIsCreating(true)
    setStoryWarning(null) // Clear previous warnings
    setShowForceConfirm(false) // Hide confirmation button

    try {
      const result = await createWallet(createForm.story, createForm.name, force)

      if (result.status === "warning") {
        setStoryWarning(result.data.validation)
        setShowForceConfirm(true)
      } else if (result.status === "success") {
        setCreateForm({ story: "", name: "" })
      }
    } finally {
      setIsCreating(false)
    }
  }

  const handleImportWallet = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!importForm.address.trim() || !importForm.name.trim()) return

    setIsImporting(true)
    try {
      await importWallet(importForm.address, importForm.name)
      setImportForm({ address: "", name: "" })
    } finally {
      setIsImporting(false)
    }
  }

  const handleRecoverWallet = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!recoverForm.mnemonic.trim() || !recoverForm.name.trim()) return

    setIsRecovering(true)
    try {
      await recoverWallet(recoverForm.mnemonic, recoverForm.name)
      setRecoverForm({ mnemonic: "", name: "" })
    } finally {
      setIsRecovering(false)
    }
  }

  const handleForceCreate = () => {
    handleCreateWallet(new Event("submit") as unknown as React.FormEvent, true)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-6">
        <div className="text-center text-white mb-8">
          <h1 className="text-4xl font-bold mb-2">Thux Wallet</h1>
          <p className="text-lg opacity-90">Manage your LAK tokens securely</p>
        </div>

        <Card className="bg-white/95 backdrop-blur-sm">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-gradient-to-r from-[#2f1c5f] to-[#ca829f] rounded-full flex items-center justify-center mb-4">
              <Wallet className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl">Welcome to Thux Wallet</CardTitle>
            <CardDescription>Create a new wallet or import an existing one to get started</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-6">
              <RPCSelector />
            </div>

            <Tabs defaultValue="create" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="create" className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Create
                </TabsTrigger>
                <TabsTrigger value="recover" className="flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Recover
                </TabsTrigger>
                <TabsTrigger value="import" className="flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Import
                </TabsTrigger>
              </TabsList>

              <TabsContent value="create" className="space-y-4">
                <form onSubmit={handleCreateWallet} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="wallet-name">Wallet Name</Label>
                    <Input
                      id="wallet-name"
                      placeholder="My Thux Wallet"
                      value={createForm.name}
                      onChange={(e) => setCreateForm((prev) => ({ ...prev, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="story">Your Personal Story</Label>
                    <Textarea
                      id="story"
                      placeholder="Tell us your story... This will be used to generate your unique wallet."
                      className="min-h-[120px]"
                      value={createForm.story}
                      onChange={(e) => setCreateForm((prev) => ({ ...prev, story: e.target.value }))}
                      required
                    />
                    <p className="text-sm text-muted-foreground">
                      Your story will be used to generate a unique wallet address, private key, and mnemonic phrase
                      using MemoryVault technology. The wallet will be funded with 100 LAK tokens.
                    </p>
                  </div>
                  {storyWarning && (
                    <Card className="bg-yellow-50 border-yellow-200 text-yellow-800 p-4 space-y-2">
                      <CardTitle className="text-base flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5" />
                        Story Personalness Warning
                      </CardTitle>
                      <CardDescription className="text-sm text-yellow-700">
                        Your story's personalness score is low ({storyWarning.personalness_score.toFixed(2)}). This
                        might make your wallet less secure.
                      </CardDescription>
                      {storyWarning.suggestions && storyWarning.suggestions.length > 0 && (
                        <div className="text-sm text-yellow-700">
                          <p className="font-semibold">Suggestions:</p>
                          <ul className="list-disc list-inside">
                            {storyWarning.suggestions.map((suggestion: string, index: number) => (
                              <li key={index}>{suggestion}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {showForceConfirm && (
                        <div className="pt-4">
                          <Button
                            type="button"
                            onClick={handleForceCreate}
                            className="w-full bg-yellow-600 hover:bg-yellow-700 text-white"
                            disabled={isCreating}
                          >
                            {isCreating ? "Proceeding Anyway..." : "Proceed Anyway"}
                          </Button>
                        </div>
                      )}
                    </Card>
                  )}
                  <Button
                    type="submit"
                    className="w-full lakha-primary hover:opacity-90"
                    disabled={isCreating || !createForm.story.trim() || !createForm.name.trim() || showForceConfirm}
                  >
                    {isCreating ? "Creating Wallet..." : "Create Wallet"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="recover" className="space-y-4">
                <form onSubmit={handleRecoverWallet} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="recover-name">Wallet Name</Label>
                    <Input
                      id="recover-name"
                      placeholder="Recovered Wallet"
                      value={recoverForm.name}
                      onChange={(e) => setRecoverForm((prev) => ({ ...prev, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mnemonic">Mnemonic Phrase</Label>
                    <Textarea
                      id="mnemonic"
                      placeholder="Enter your 12 or 24 word mnemonic phrase..."
                      className="min-h-[120px] font-mono text-sm"
                      value={recoverForm.mnemonic}
                      onChange={(e) => setRecoverForm((prev) => ({ ...prev, mnemonic: e.target.value }))}
                      required
                    />
                    <p className="text-sm text-muted-foreground">
                      Enter your mnemonic phrase to recover your wallet from your personal story.
                    </p>
                  </div>
                  <Button
                    type="submit"
                    className="w-full lakha-primary hover:opacity-90"
                    disabled={isRecovering || !recoverForm.mnemonic.trim() || !recoverForm.name.trim()}
                  >
                    {isRecovering ? "Recovering Wallet..." : "Recover Wallet"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="import" className="space-y-4">
                <form onSubmit={handleImportWallet} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="import-name">Wallet Name</Label>
                    <Input
                      id="import-name"
                      placeholder="Imported Wallet"
                      value={importForm.name}
                      onChange={(e) => setImportForm((prev) => ({ ...prev, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wallet-address">Wallet Address</Label>
                    <Input
                      id="wallet-address"
                      placeholder="lahka1..."
                      className="font-mono text-sm"
                      value={importForm.address}
                      onChange={(e) => setImportForm((prev) => ({ ...prev, address: e.target.value }))}
                      required
                    />
                    <p className="text-sm text-muted-foreground">
                      Enter an existing Thux Wallet address to import it.
                    </p>
                  </div>
                  <Button
                    type="submit"
                    className="w-full lakha-primary hover:opacity-90"
                    disabled={isImporting || !importForm.address.trim() || !importForm.name.trim()}
                  >
                    {isImporting ? "Importing Wallet..." : "Import Wallet"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
