"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useWallet } from "@/components/providers/wallet-provider"
import { History, Search, RefreshCw, ArrowUpRight, ArrowDownLeft, ExternalLink } from "lucide-react"

interface Transaction {
  hash: string
  from: string
  to: string
  amount: string
  timestamp: string
  status: "pending" | "confirmed" | "failed"
  type: "sent" | "received"
}

export function TransactionHistory() {
  const { currentWallet, getTransactionHistory } = useWallet()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    loadTransactions()
  }, [currentWallet])

  useEffect(() => {
    if (searchTerm) {
      const filtered = transactions.filter(
        (tx) =>
          tx.hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tx.from.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tx.to.toLowerCase().includes(searchTerm.toLowerCase()),
      )
      setFilteredTransactions(filtered)
    } else {
      setFilteredTransactions(transactions)
    }
  }, [searchTerm, transactions])

  const loadTransactions = async () => {
    if (!currentWallet) return

    setIsLoading(true)
    try {
      const txHistory = await getTransactionHistory()
      const processedTx = txHistory.map((tx) => ({
        ...tx,
        type: tx.to.toLowerCase() === currentWallet.address.toLowerCase() ? "received" : "sent",
      }))
      setTransactions(processedTx)
    } catch (error) {
      console.error("Failed to load transaction history:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "default"
      case "pending":
        return "secondary"
      case "failed":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const formatAddress = (address: string) => {
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`
  }

  const formatAmount = (amount: string, type: string) => {
    const sign = type === "received" ? "+" : "-"
    return `${sign}${Number.parseFloat(amount).toLocaleString()} LAK`
  }

  return (
    <Card className="bg-white/95 backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <History className="w-5 h-5" />
              Transaction History
            </CardTitle>
            <CardDescription>View all your LAK transactions</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={loadTransactions} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Transaction List */}
        <div className="space-y-3">
          {isLoading ? (
            <div className="text-center py-8">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-muted-foreground" />
              <p className="text-muted-foreground">Loading transactions...</p>
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="text-center py-8">
              <History className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-muted-foreground">
                {searchTerm ? "No transactions found matching your search." : "No transactions yet."}
              </p>
            </div>
          ) : (
            filteredTransactions.map((tx) => (
              <Card key={tx.hash} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-full ${
                        tx.type === "received" ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                      }`}
                    >
                      {tx.type === "received" ? (
                        <ArrowDownLeft className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium capitalize">{tx.type}</span>
                        <Badge variant={getStatusColor(tx.status)}>{tx.status}</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {tx.type === "received" ? "From" : "To"}:{" "}
                        {formatAddress(tx.type === "received" ? tx.from : tx.to)}
                      </div>
                      <div className="text-xs text-muted-foreground">{new Date(tx.timestamp).toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`font-semibold ${tx.type === "received" ? "text-green-600" : "text-red-600"}`}>
                      {formatAmount(tx.amount, tx.type)}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs"
                      onClick={() => {
                        // Open transaction in explorer
                        window.open(`https://explorer.lakha.io/tx/${tx.hash}`, "_blank")
                      }}
                    >
                      <ExternalLink className="w-3 h-3 mr-1" />
                      View
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
