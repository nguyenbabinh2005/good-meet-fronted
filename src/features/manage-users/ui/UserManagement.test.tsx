import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError } from 'axios'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { UserManagement } from './UserManagement.tsx'

const calls: unknown[] = []
let queryState: Record<string, unknown> = {}

vi.mock('../api/admin-users.api', () => ({
  useAdminUsersQuery: () => queryState,
  useSetUserLockedMutation: () => ({
    isError: false,
    isPending: false,
    mutate: (input: unknown) => calls.push(input),
  }),
}))
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    i18n: { language: 'en' },
    t: (key: string, values?: Record<string, unknown>) => (values?.name ? `${key}:${values.name}` : key),
  }),
}))

const user = { createdAt: '2026-10-20T10:00:00Z', email: 'a@example.com', locked: false, roles: ['MEMBER'] }
const items = [
  { ...user, displayName: 'Admin', id: 'me' },
  { ...user, displayName: 'An', id: 'u1' },
  { ...user, displayName: 'Binh', id: 'u2', locked: true },
]

describe('UserManagement', () => {
  beforeEach(() => {
    calls.length = 0
    queryState = { data: { items, page: 0, size: 20, totalElements: 3, totalPages: 1 } }
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('does not let an admin lock their own account', () => {
    render(<UserManagement currentUserId="me" />)

    expect(screen.getByRole('button', { name: 'adminUsers.lockNamed:Admin' })).toBeDisabled()
  })

  it('locks and unlocks after confirmation', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const actor = userEvent.setup()
    render(<UserManagement currentUserId="me" />)

    await actor.click(screen.getByRole('button', { name: 'adminUsers.lockNamed:An' }))
    await actor.click(screen.getByRole('button', { name: 'adminUsers.unlockNamed:Binh' }))

    expect(calls).toEqual([
      { actorId: 'me', locked: true, userId: 'u1' },
      { actorId: 'me', locked: false, userId: 'u2' },
    ])
  })

  it('does nothing when confirmation is dismissed', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    const actor = userEvent.setup()
    render(<UserManagement currentUserId="me" />)

    await actor.click(screen.getByRole('button', { name: 'adminUsers.lockNamed:An' }))

    expect(calls).toEqual([])
  })

  it('explains a missing permission', () => {
    queryState = {
      error: new AxiosError('failed', 'ERR', undefined, undefined, {
        config: {} as never,
        data: {},
        headers: {},
        status: 403,
        statusText: '',
      }),
      isError: true,
    }
    render(<UserManagement currentUserId="me" />)

    expect(screen.getByRole('alert')).toHaveTextContent('adminUsers.forbidden')
  })
})
