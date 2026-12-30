import { useMyPermissionsQuery } from '../api/permissions.api.ts'

export const useAdminAccess = (userId: string | undefined) => {
  const query = useMyPermissionsQuery(userId)
  const granted = new Set(query.data)
  const canManageUsers = granted.has('users.manage')
  const canManageMeetings = granted.has('admin.meetings.manage')
  const canViewStatistics = granted.has('admin.stats.view')

  return {
    canManageMeetings,
    canManageUsers,
    canViewStatistics,
    isAdmin: canManageUsers || canManageMeetings || canViewStatistics,
    isError: query.isError,
    isPending: query.isPending,
  }
}
