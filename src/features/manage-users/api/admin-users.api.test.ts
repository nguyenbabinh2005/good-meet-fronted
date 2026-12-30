import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiRequest } from '../../../shared/api/api-client'
import { searchUsers, setUserLocked } from './admin-users.api.ts'

vi.mock('../../../shared/api/api-client', () => ({ apiRequest: vi.fn() }))

describe('admin users api', () => {
  beforeEach(() => {
    vi.mocked(apiRequest).mockReset()
  })

  it('searches with paging and the acting user header', async () => {
    await searchUsers({ actorId: 'a1', keyword: 'an', page: 2, size: 20 })

    expect(apiRequest).toHaveBeenCalledWith({
      headers: { 'X-User-Id': 'a1' },
      params: { keyword: 'an', page: 2, size: 20 },
      url: '/admin/users',
    })
  })

  it('sends the lock state', async () => {
    await setUserLocked({ actorId: 'a1', locked: true, userId: 'u1' })

    expect(apiRequest).toHaveBeenCalledWith({
      data: { locked: true },
      headers: { 'X-User-Id': 'a1' },
      method: 'PUT',
      url: '/admin/users/u1/lock',
    })
  })
})
