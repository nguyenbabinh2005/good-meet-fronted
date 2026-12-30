import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { apiRequest } from '../../../shared/api/api-client'
import { userHeaders } from '../../../shared/api/http-client'

export type Statistics = {
  activeRooms: number
  meetingsPerDay: { date: string; meetings: number }[]
  totalMeetings: number
  totalUsers: number
}

export const getStatistics = (actorId: string, days: number) =>
  apiRequest<Statistics>({ headers: userHeaders(actorId), params: { days }, url: '/admin/statistics' })

export const useStatisticsQuery = (actorId: string, days: number) =>
  useQuery({
    placeholderData: keepPreviousData,
    queryFn: () => getStatistics(actorId, days),
    queryKey: ['admin-statistics', actorId, days],
    refetchOnMount: 'always',
    retry: false,
  })
