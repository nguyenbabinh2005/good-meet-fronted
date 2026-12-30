import { Navigate } from 'react-router-dom'
import { useAppSelector } from '../../app/store'
import { useAdminAccess } from '../../features/admin-access'

const AdminHomePage = () => {
  const userId = useAppSelector((state) => state.auth.user?.userId)
  const access = useAdminAccess(userId)
  const destination = access.canViewStatistics ? 'statistics' : access.canManageUsers ? 'users' : 'meetings'

  return <Navigate replace to={`/admin/${destination}`} />
}

export default AdminHomePage
