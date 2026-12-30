import { useTranslation } from 'react-i18next'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAppSelector } from '../../app/store'
import { AdminMeetingDetail } from '../../features/manage-meetings'

const AdminMeetingDetailPage = () => {
  const { t } = useTranslation()
  const { meetingId } = useParams()
  const location = useLocation()
  const userId = useAppSelector((state) => state.auth.user?.userId)
  const listSearch = (location.state as { listSearch?: string } | null)?.listSearch

  return (
    <section className="page-card meetings-page">
      <Link className="meeting-list-link" to={{ pathname: '/admin/meetings', search: listSearch }}>
        {t('adminMeetings.back')}
      </Link>
      {userId && meetingId && <AdminMeetingDetail currentUserId={userId} key={meetingId} meetingId={meetingId} />}
    </section>
  )
}

export default AdminMeetingDetailPage
