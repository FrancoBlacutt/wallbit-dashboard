"use client"

import { useQuery } from "@tanstack/react-query"
import { ExchangeRates } from "@/types"

export function useExchangeRates() {
  return useQuery<ExchangeRates>({
    queryKey: ["exchange-rates"],
    queryFn: async () => {
      const res = await fetch("/api/exchange-rates")
      if (!res.ok) throw new Error("Failed to fetch exchange rates")
      return res.json()
    },
    refetchInterval: 5 * 60_000, // every 5 min
    staleTime: 4 * 60_000,
  })
}
