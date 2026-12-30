import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '../../../shared/api/api-client'
import { userHeaders } from '../../../shared/api/http-client'
import type { AdminUser, AdminUserPage } from '../model/types.ts'

export const ADMIN_USERS_PAGE_SIZE = 20

export const adminUserKeys = {
  all: ['admin-users'] as const,
  list: (actorId: string, keyword: string, page: number) =>
    [...adminUserKeys.all, actorId, 'list', keyword, page] as const,
}

type SearchInput = { actorId: string; keyword: string; page: number; size: number }
type LockInput = { actorId: string; locked: boolean; userId: string }

export const searchUsers = ({ actorId, keyword, page, size }: SearchInput) =>
  apiRequest<AdminUserPage>({
    headers: userHeaders(actorId),
    params: { keyword: keyword || undefined, page, size },
    url: '/admin/users',
  })

export const setUserLocked = ({ actorId, locked, userId }: LockInput) =>
  apiRequest<AdminUser>({
    data: { locked },
    headers: userHeaders(actorId),
    method: 'PUT',
    url: `/admin/users/${encodeURIComponent(userId)}/lock`,
  })

export const useAdminUsersQuery = (actorId: string | undefined, keyword: string, page: number) =>
  useQuery({
    enabled: Boolean(actorId),
    placeholderData: keepPreviousData,
    queryFn: () => searchUsers({ actorId: actorId!, keyword, page, size: ADMIN_USERS_PAGE_SIZE }),
    queryKey: adminUserKeys.list(actorId ?? '', keyword, page),
    retry: false,
  })

export const useSetUserLockedMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: setUserLocked,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminUserKeys.all }),
  })
}
