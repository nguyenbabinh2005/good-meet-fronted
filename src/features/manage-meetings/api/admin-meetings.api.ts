import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { meetingKeys } from '../../../entities/meeting/api/meeting.api'
import type { MeetingStatus } from '../../../entities/meeting/model/types'
import { apiRequest } from '../../../shared/api/api-client'
import { userHeaders } from '../../../shared/api/http-client'
import type { AdminMeeting, AdminMeetingDetail, AdminMeetingPage } from '../model/types.ts'

export const ADMIN_MEETINGS_PAGE_SIZE = 20

export const adminMeetingKeys = {
  all: ['admin-meetings'] as const,
  detail: (actorId: string, meetingId: string) => [...adminMeetingKeys.all, actorId, 'detail', meetingId] as const,
  list: (actorId: string, status: MeetingStatus | undefined, page: number) =>
    [...adminMeetingKeys.all, actorId, 'list', status ?? 'ALL', page] as const,
}

type SearchInput = { actorId: string; page: number; size: number; status?: MeetingStatus }
type MeetingInput = { actorId: string; meetingId: string }

const path = (meetingId: string) => `/admin/meetings/${encodeURIComponent(meetingId)}`

export const searchMeetings = ({ actorId, page, size, status }: SearchInput) =>
  apiRequest<AdminMeetingPage>({
    headers: userHeaders(actorId),
    params: { page, size, status },
    url: '/admin/meetings',
  })

export const getAdminMeeting = ({ actorId, meetingId }: MeetingInput) =>
  apiRequest<AdminMeetingDetail>({ headers: userHeaders(actorId), url: path(meetingId) })

export const forceEndMeeting = ({ actorId, meetingId }: MeetingInput) =>
  apiRequest<AdminMeeting>({ headers: userHeaders(actorId), method: 'POST', url: `${path(meetingId)}/end` })

export const useAdminMeetingsQuery = (actorId: string, status: MeetingStatus | undefined, page: number) =>
  useQuery({
    placeholderData: keepPreviousData,
    queryFn: () => searchMeetings({ actorId, page, size: ADMIN_MEETINGS_PAGE_SIZE, status }),
    queryKey: adminMeetingKeys.list(actorId, status, page),
    retry: false,
  })

export const useAdminMeetingQuery = (actorId: string, meetingId: string) =>
  useQuery({
    queryFn: () => getAdminMeeting({ actorId, meetingId }),
    queryKey: adminMeetingKeys.detail(actorId, meetingId),
    retry: false,
  })

export const useForceEndMeetingMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: forceEndMeeting,
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: adminMeetingKeys.all }),
        queryClient.invalidateQueries({ queryKey: meetingKeys.all }),
      ]),
  })
}
