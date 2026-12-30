import { useTranslation } from 'react-i18next'
import { useAppSelector } from '../../app/store'
import { UserManagement } from '../../features/manage-users'

const AdminUsersPage = () => {
  const { t } = useTranslation()
  const userId = useAppSelector((state) => state.auth.user?.userId)

  return (
    <section className="page-card meetings-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">{t('adminUsers.eyebrow')}</p>
          <h1>{t('adminUsers.title')}</h1>
        </div>
      </div>
      {userId && <UserManagement currentUserId={userId} />}
    </section>
  )
}

export default AdminUsersPage
