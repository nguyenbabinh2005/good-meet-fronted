export type RecordingStatus = 'COMPLETED' | 'FAILED' | 'RECORDING'

export type Recording = {
  endedAt: string | null
  fileLocation: string
  fileUrl: string | null
  id: string
  startedAt: string
  startedByParticipantId: string
  status: RecordingStatus
}
