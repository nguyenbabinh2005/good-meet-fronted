import type { MeetingStatus } from '../../../entities/meeting/model/types'
import type { ParticipantRole } from '../../../entities/participant/model/types'

export type AdminMeeting = {
  createdAt: string
  id: string
  publicCode: string
  scheduledEndAt: string | null
  scheduledStartAt: string | null
  status: MeetingStatus
  title: string
}

export type AdminMeetingPage = {
  items: AdminMeeting[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export type AdminParticipant = {
  displayName: string
  id: string
  role: ParticipantRole
  userId: string | null
}

export type AdminAttendance = {
  joinedAt: string
  leftAt: string | null
  participantId: string
}

export type AdminSession = {
  attendances: AdminAttendance[]
  endedAt: string | null
  id: string
  startedAt: string
}

export type AdminMeetingDetail = {
  host: AdminParticipant | null
  meeting: AdminMeeting
  participants: AdminParticipant[]
  sessions: AdminSession[]
}
