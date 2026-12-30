import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AdminMeetingDetail } from './AdminMeetingDetail.tsx'

const calls: unknown[] = []
let status = 'ACTIVE'

vi.mock('../api/admin-meetings.api', () => ({
  useAdminMeetingQuery: () => ({
    data: {
      host: { displayName: 'An', id: 'p1', role: 'HOST', userId: 'u1' },
      meeting: {
        createdAt: '2026-12-20T10:00:00Z',
        id: 'm1',
        publicCode: 'gm-abcd-efgh',
        scheduledEndAt: null,
        scheduledStartAt: null,
        status,
        title: 'Weekly',
      },
      participants: [{ displayName: 'An', id: 'p1', role: 'HOST', userId: 'u1' }],
      sessions: [],
    },
    isPending: false,
  }),
  useForceEndMeetingMutation: () => ({
    isError: false,
    isPending: false,
    mutate: (input: unknown) => calls.push(input),
  }),
}))
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ i18n: { language: 'en' }, t: (key: string) => key }),
}))

describe('AdminMeetingDetail', () => {
  beforeEach(() => {
    calls.length = 0
    status = 'ACTIVE'
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('forces an active meeting to end after confirmation', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const user = userEvent.setup()
    render(<AdminMeetingDetail currentUserId="a1" meetingId="m1" />)

    await user.click(screen.getByRole('button', { name: 'adminMeetings.forceEnd' }))

    expect(calls).toEqual([{ actorId: 'a1', meetingId: 'm1' }])
  })

  it('offers no force end once the meeting is over', () => {
    status = 'ENDED'
    render(<AdminMeetingDetail currentUserId="a1" meetingId="m1" />)

    expect(screen.queryByRole('button', { name: 'adminMeetings.forceEnd' })).not.toBeInTheDocument()
  })
})
