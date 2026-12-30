import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiRequest } from '../../../shared/api/api-client'
import { forceEndMeeting, getAdminMeeting, searchMeetings } from './admin-meetings.api.ts'

vi.mock('../../../shared/api/api-client', () => ({ apiRequest: vi.fn(), apiRequestVoid: vi.fn() }))

describe('admin meetings api', () => {
  beforeEach(() => {
    vi.mocked(apiRequest).mockReset()
  })

  it('filters the list by status', async () => {
    await searchMeetings({ actorId: 'a1', page: 1, size: 20, status: 'ACTIVE' })

    expect(apiRequest).toHaveBeenCalledWith({
      headers: { 'X-User-Id': 'a1' },
      params: { page: 1, size: 20, status: 'ACTIVE' },
      url: '/admin/meetings',
    })
  })

  it('loads a meeting by id', async () => {
    await getAdminMeeting({ actorId: 'a1', meetingId: 'm1' })

    expect(apiRequest).toHaveBeenCalledWith({ headers: { 'X-User-Id': 'a1' }, url: '/admin/meetings/m1' })
  })

  it('forces a meeting to end', async () => {
    await forceEndMeeting({ actorId: 'a1', meetingId: 'm1' })

    expect(apiRequest).toHaveBeenCalledWith({
      headers: { 'X-User-Id': 'a1' },
      method: 'POST',
      url: '/admin/meetings/m1/end',
    })
  })
})
