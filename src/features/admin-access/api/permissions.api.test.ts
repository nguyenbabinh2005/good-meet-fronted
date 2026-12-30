import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiRequest } from '../../../shared/api/api-client'
import { getMyPermissions } from './permissions.api.ts'

vi.mock('../../../shared/api/api-client', () => ({ apiRequest: vi.fn() }))

describe('getMyPermissions', () => {
  beforeEach(() => {
    vi.mocked(apiRequest).mockReset()
  })

  it('returns the permission codes of the signed-in user', async () => {
    vi.mocked(apiRequest).mockResolvedValue({ permissions: ['users.manage'], roles: ['ADMIN'], userId: 'a1' })

    await expect(getMyPermissions('a1')).resolves.toEqual(['users.manage'])
    expect(apiRequest).toHaveBeenCalledWith({ headers: { 'X-User-Id': 'a1' }, url: '/rbac/me/permissions' })
  })
})
