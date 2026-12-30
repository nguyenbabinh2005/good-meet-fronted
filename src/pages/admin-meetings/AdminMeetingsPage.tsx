import { useTranslation } from 'react-i18next'
import { useAppSelector } from '../../app/store'
import { AdminMeetingList } from '../../features/manage-meetings'

const AdminMeetingsPage = () => {
  const { t } = useTranslation()
  const userId = useAppSelector((state) => state.auth.user?.userId)

  return (
    <section className="page-card meetings-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">{t('adminUsers.eyebrow')}</p>
          <h1>{t('adminMeetings.title')}</h1>
        </div>
      </div>
      {userId && <AdminMeetingList currentUserId={userId} />}
    </section>
  )
}

export default AdminMeetingsPage
