import { useTranslation } from 'react-i18next'
import { NavLink, Outlet } from 'react-router-dom'
import { useAppSelector } from '../../app/store'
import { useAdminAccess } from '../../features/admin-access'
import styles from './AdminLayout.module.scss'

const AdminLayout = () => {
  const { t } = useTranslation()
  const userId = useAppSelector((state) => state.auth.user?.userId)
  const access = useAdminAccess(userId)

  if (access.isPending) return <p className="meeting-list-empty">{t('admin.checking')}</p>
  if (!access.isAdmin) {
    return (
      <p className="form-error" role="alert">
        {t(access.isError ? 'admin.checkFailed' : 'admin.forbidden')}
      </p>
    )
  }

  return (
    <div className={styles.layout}>
      <nav aria-label={t('navigation.admin')} className={styles.tabs}>
        {access.canViewStatistics && <NavLink to="/admin/statistics">{t('admin.statistics')}</NavLink>}
        {access.canManageUsers && <NavLink to="/admin/users">{t('admin.users')}</NavLink>}
        {access.canManageMeetings && <NavLink to="/admin/meetings">{t('admin.meetings')}</NavLink>}
      </nav>
      <Outlet />
    </div>
  )
}

export default AdminLayout
