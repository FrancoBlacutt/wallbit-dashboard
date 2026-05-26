import { useQuery } from "@tanstack/react-query"
import { ExchangeRates } from "@/types"
import { fetchExchangeRates } from "@/lib/exchange-rates"

export function useExchangeRates() {
  return useQuery<ExchangeRates>({
    queryKey: ["exchange-rates"],
    queryFn: fetchExchangeRates,
    refetchInterval: 5 * 60_000,
    staleTime: 4 * 60_000,
  })
}
