import { useQuery } from '@tanstack/react-query'
import { fetchGrandmasters, fetchPlayerData } from '../services/chessApi'
import type { GrandmastersResponse, PlayerData } from '../services/chessApi'

export const useGrandmasters = (page: number = 1, limit: number = 20) => {
  return useQuery<GrandmastersResponse>({
    queryKey: ['grandmasters', page, limit],
    queryFn: () => fetchGrandmasters(page, limit),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export const usePlayerData = (username: string) => {
  return useQuery<PlayerData>({
    queryKey: ['player', username],
    queryFn: () => fetchPlayerData(username),
    enabled: !!username,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}
