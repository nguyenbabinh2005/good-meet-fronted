import { useTranslation } from 'react-i18next'
import { useAppSelector } from '../../app/store'
import { StatisticsOverview } from '../../features/admin-statistics'

const AdminStatisticsPage = () => {
  const { t } = useTranslation()
  const userId = useAppSelector((state) => state.auth.user?.userId)

  return (
    <section className="page-card meetings-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">{t('adminUsers.eyebrow')}</p>
          <h1>{t('admin.statistics')}</h1>
        </div>
      </div>
      {userId && <StatisticsOverview currentUserId={userId} />}
    </section>
  )
}

export default AdminStatisticsPage
