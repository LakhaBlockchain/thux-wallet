"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"

export interface Wallet {
  id: string
  name: string
  address: string
  privateKey: string
  balance: string
  createdAt: Date
}

export interface RPCEndpoint {
  name: string
  url: string
  isActive: boolean
}

interface WalletContextType {
  currentWallet: Wallet | null
  wallets: Wallet[]
  rpcEndpoints: RPCEndpoint[]
  currentRPC: RPCEndpoint | null
  isConnected: boolean
  createWallet: (
    story: string,
    name: string,
    force?: boolean,
  ) => Promise<{ status: string; message?: string; data?: any }>
  importWallet: (address: string, name: string) => Promise<void>
  recoverWallet: (mnemonic: string, name: string) => Promise<void>
  selectWallet: (walletId: string) => void
  switchRPC: (rpcUrl: string) => Promise<void>
  addCustomRPC: (name: string, url: string) => void
  refreshBalance: () => Promise<void>
  sendTransaction: (to: string, amount: string) => Promise<string>
  getTransactionHistory: () => Promise<any[]>
  requestFaucet: (amount?: number) => Promise<void>
}

const WalletContext = createContext<WalletContextType | undefined>(undefined)

const DEFAULT_RPC_ENDPOINTS: RPCEndpoint[] = [
  { name: "Local Development", url: "http://localhost:5000", isActive: true },
  { name: "Lakha Testnet", url: "https://testnet-rpc.lakha.io", isActive: false },
  { name: "Lakha Mainnet", url: "https://rpc.lakha.io", isActive: false },
]

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [currentWallet, setCurrentWallet] = useState<Wallet | null>(null)
  const [wallets, setWallets] = useState<Wallet[]>([])
  const [rpcEndpoints, setRpcEndpoints] = useState<RPCEndpoint[]>(DEFAULT_RPC_ENDPOINTS)
  const [currentRPC, setCurrentRPC] = useState<RPCEndpoint | null>(DEFAULT_RPC_ENDPOINTS[0])
  const [isConnected, setIsConnected] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    // Load saved data from localStorage
    const savedWallets = localStorage.getItem("lakha-wallets")
    const savedCurrentWallet = localStorage.getItem("lakha-current-wallet")
    const savedRPC = localStorage.getItem("lakha-current-rpc")
    const savedCustomRPCs = localStorage.getItem("lakha-custom-rpcs")

    if (savedWallets) {
      const parsedWallets = JSON.parse(savedWallets)
      setWallets(parsedWallets)
    }

    if (savedCurrentWallet) {
      const walletId = JSON.parse(savedCurrentWallet)
      const wallet = JSON.parse(savedWallets || "[]").find((w: Wallet) => w.id === walletId)
      if (wallet) setCurrentWallet(wallet)
    }

    if (savedRPC) {
      const rpcUrl = JSON.parse(savedRPC)
      const rpc = rpcEndpoints.find((r) => r.url === rpcUrl) || rpcEndpoints[0]
      setCurrentRPC(rpc)
    }

    if (savedCustomRPCs) {
      const customRPCs = JSON.parse(savedCustomRPCs)
      setRpcEndpoints((prev) => [...prev, ...customRPCs])
    }
  }, [])

  useEffect(() => {
    if (currentRPC) {
      checkConnection()
    }
  }, [currentRPC])

  const checkConnection = async () => {
    if (!currentRPC) return

    try {
      const response = await fetch(`${currentRPC.url}/api/health`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      })
      const data = await response.json()
      setIsConnected(response.ok && data.status === "healthy")
    } catch (error) {
      setIsConnected(false)
    }
  }

  const createWallet = async (
    story: string,
    name: string,
    force = false,
  ): Promise<{ status: string; message?: string; data?: any }> => {
    try {
      const response = await fetch(`${currentRPC?.url}/api/memoryvault/create-funded-wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          story: story,
          funding_amount: 100.0,
          force: force, // Include force parameter
        }),
      })

      const data = await response.json()

      if (data.status === "warning") {
        return data // Return warning data to the component
      }

      if (!response.ok || data.status !== "success") {
        throw new Error(data.message || "Failed to create wallet")
      }

      const newWallet: Wallet = {
        id: Date.now().toString(),
        name,
        address: data.data.address,
        privateKey: data.data.private_key,
        balance: data.data.balance?.toString() || "100",
        createdAt: new Date(),
      }

      const updatedWallets = [...wallets, newWallet]
      setWallets(updatedWallets)
      setCurrentWallet(newWallet)

      localStorage.setItem("lakha-wallets", JSON.stringify(updatedWallets))
      localStorage.setItem("lakha-current-wallet", JSON.stringify(newWallet.id))

      toast({
        title: "Wallet Created & Funded",
        description: `${name} wallet created with 100 LAK tokens!`,
      })
      return { status: "success", data: newWallet } // Return success status
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create wallet. Please try again.",
        variant: "destructive",
      })
      return { status: "error", message: error instanceof Error ? error.message : "Unknown error" } // Return error status
    }
  }

  const importWallet = async (address: string, name: string) => {
    try {
      // Validate the address first
      const validateResponse = await fetch(`${currentRPC?.url}/api/utils/validate-address`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address }),
      })

      if (!validateResponse.ok) throw new Error("Invalid address")

      const newWallet: Wallet = {
        id: Date.now().toString(),
        name,
        address,
        privateKey: "imported-wallet", // No private key for imported wallets
        balance: "0",
        createdAt: new Date(),
      }

      const updatedWallets = [...wallets, newWallet]
      setWallets(updatedWallets)
      setCurrentWallet(newWallet)

      localStorage.setItem("lakha-wallets", JSON.stringify(updatedWallets))
      localStorage.setItem("lakha-current-wallet", JSON.stringify(newWallet.id))

      toast({
        title: "Wallet Imported",
        description: `${name} wallet imported successfully!`,
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to import wallet. Please check the address.",
        variant: "destructive",
      })
    }
  }

  const recoverWallet = async (mnemonic: string, name: string) => {
    try {
      const response = await fetch(`${currentRPC?.url}/api/memoryvault/generate-from-mnemonic`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mnemonic }),
      })

      if (!response.ok) throw new Error("Failed to recover wallet")

      const data = await response.json()
      const newWallet: Wallet = {
        id: Date.now().toString(),
        name,
        address: data.data.address,
        privateKey: data.data.private_key,
        balance: "0",
        createdAt: new Date(),
      }

      const updatedWallets = [...wallets, newWallet]
      setWallets(updatedWallets)
      setCurrentWallet(newWallet)

      localStorage.setItem("lakha-wallets", JSON.stringify(updatedWallets))
      localStorage.setItem("lakha-current-wallet", JSON.stringify(newWallet.id))

      toast({
        title: "Wallet Recovered",
        description: `${name} wallet recovered successfully!`,
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to recover wallet. Please check your mnemonic phrase.",
        variant: "destructive",
      })
    }
  }

  const selectWallet = (walletId: string) => {
    const wallet = wallets.find((w) => w.id === walletId)
    if (wallet) {
      setCurrentWallet(wallet)
      localStorage.setItem("lakha-current-wallet", JSON.stringify(walletId))
    }
  }

  const switchRPC = async (rpcUrl: string) => {
    const rpc = rpcEndpoints.find((r) => r.url === rpcUrl)
    if (rpc) {
      setCurrentRPC(rpc)
      localStorage.setItem("lakha-current-rpc", JSON.stringify(rpcUrl))
      await checkConnection()
    }
  }

  const addCustomRPC = (name: string, url: string) => {
    const newRPC: RPCEndpoint = { name, url, isActive: false }
    const updatedRPCs = [...rpcEndpoints, newRPC]
    setRpcEndpoints(updatedRPCs)

    const customRPCs = updatedRPCs.filter(
      (rpc) => !DEFAULT_RPC_ENDPOINTS.some((defaultRPC) => defaultRPC.url === rpc.url),
    )
    localStorage.setItem("lakha-custom-rpcs", JSON.stringify(customRPCs))
  }

  const refreshBalance = async () => {
    if (!currentWallet || !currentRPC) return

    try {
      const response = await fetch(`${currentRPC.url}/api/accounts/${currentWallet.address}/balance`)
      if (response.ok) {
        const data = await response.json()
        const balance = data.data?.balance?.toString() || "0"
        const updatedWallet = { ...currentWallet, balance }
        setCurrentWallet(updatedWallet)

        const updatedWallets = wallets.map((w) => (w.id === currentWallet.id ? updatedWallet : w))
        setWallets(updatedWallets)
        localStorage.setItem("lakha-wallets", JSON.stringify(updatedWallets))
      }
    } catch (error) {
      console.error("Failed to refresh balance:", error)
    }
  }

  const sendTransaction = async (to: string, amount: string): Promise<string> => {
    if (!currentWallet || !currentRPC) throw new Error("No wallet or RPC selected")

    const response = await fetch(`${currentRPC.url}/api/transactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        from_address: currentWallet.address,
        to_address: to,
        amount: Number.parseFloat(amount),
        transaction_type: "transfer",
        gas_limit: 21000,
        gas_price: 1.0,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.message || "Transaction failed")
    }

    const data = await response.json()
    await refreshBalance()
    return data.data?.transaction_hash || data.data?.hash || "transaction-sent"
  }

  const getTransactionHistory = async (): Promise<any[]> => {
    if (!currentWallet || !currentRPC) return []

    try {
      const response = await fetch(`${currentRPC.url}/api/accounts/${currentWallet.address}`)
      if (response.ok) {
        const data = await response.json()
        return data.data?.transactions || []
      }
    } catch (error) {
      console.error("Failed to fetch transaction history:", error)
    }
    return []
  }

  const requestFaucet = async (amount = 100) => {
    if (!currentWallet || !currentRPC) return

    try {
      const response = await fetch(`${currentRPC.url}/api/faucet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address: currentWallet.address,
          amount,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Faucet request failed")
      }

      toast({
        title: "Faucet Request Successful",
        description: `${amount} LAK tokens have been sent to your wallet!`,
      })

      // Refresh balance after a short delay
      setTimeout(() => {
        refreshBalance()
      }, 2000)
    } catch (error) {
      toast({
        title: "Faucet Request Failed",
        description: error instanceof Error ? error.message : "Failed to request tokens from faucet.",
        variant: "destructive",
      })
    }
  }

  return (
    <WalletContext.Provider
      value={{
        currentWallet,
        wallets,
        rpcEndpoints,
        currentRPC,
        isConnected,
        createWallet,
        importWallet,
        recoverWallet,
        selectWallet,
        switchRPC,
        addCustomRPC,
        refreshBalance,
        sendTransaction,
        getTransactionHistory,
        requestFaucet,
      }}
    >
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  const context = useContext(WalletContext)
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider")
  }
  return context
}
