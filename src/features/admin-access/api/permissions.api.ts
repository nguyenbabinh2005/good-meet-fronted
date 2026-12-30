import { useQuery } from '@tanstack/react-query'
import { apiRequest } from '../../../shared/api/api-client'
import { userHeaders } from '../../../shared/api/http-client'

type MyPermissions = {
  permissions: string[]
  roles: string[]
  userId: string
}

export const getMyPermissions = async (userId: string) => {
  const response = await apiRequest<MyPermissions>({
    headers: userHeaders(userId),
    url: '/rbac/me/permissions',
  })
  return response.permissions
}

export const useMyPermissionsQuery = (userId: string | undefined) =>
  useQuery({
    enabled: Boolean(userId),
    queryFn: () => getMyPermissions(userId!),
    queryKey: ['my-permissions', userId ?? ''],
  })
