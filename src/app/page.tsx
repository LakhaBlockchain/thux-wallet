"use client"

import { useWallet } from "@/components/providers/wallet-provider"
import { WalletSetup } from "@/components/wallet/wallet-setup"
import { WalletDashboard } from "@/components/wallet/wallet-dashboard"

export default function Home() {
  const { currentWallet } = useWallet()

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#2f1c5f] to-[#ca829f]">
      {!currentWallet ? <WalletSetup /> : <WalletDashboard />}
    </main>
  )
}
