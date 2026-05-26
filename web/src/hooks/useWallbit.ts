"use client"

import { useQuery } from "@tanstack/react-query"
import { CheckingBalance, StocksBalance, TransactionsResponse } from "@/types"

interface BalanceResponse {
  checking: CheckingBalance
  stocks: StocksBalance
}

export function useBalance() {
  return useQuery<BalanceResponse>({
    queryKey: ["balance"],
    queryFn: async () => {
      const res = await fetch("/api/wallbit/balance")
      if (!res.ok) throw new Error("Failed to fetch balance")
      return res.json()
    },
    refetchInterval: 60_000,
    staleTime: 30_000,
  })
}

export function useTransactions(page = 1, limit = 10) {
  return useQuery<TransactionsResponse>({
    queryKey: ["transactions", page, limit],
    queryFn: async () => {
      const res = await fetch(`/api/wallbit/transactions?page=${page}&limit=${limit}`)
      if (!res.ok) throw new Error("Failed to fetch transactions")
      return res.json()
    },
    staleTime: 30_000,
  })
}

export function useAsset(symbol: string | null) {
  return useQuery({
    queryKey: ["asset", symbol],
    queryFn: async () => {
      if (!symbol) return null
      const res = await fetch(`/api/wallbit/asset/${symbol}`)
      if (!res.ok) throw new Error(`Failed to fetch asset ${symbol}`)
      return res.json()
    },
    enabled: !!symbol,
    refetchInterval: 60_000,
    staleTime: 30_000,
  })
}
