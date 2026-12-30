import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router-dom'
import type { MeetingStatus } from '../../../entities/meeting/model/types'
import { getApiError } from '../../../shared/api/api-error'
import { formatDateTime } from '../../../shared/lib/date-time'
import { Pagination } from '../../../shared/ui/pagination'
import { useAdminMeetingsQuery } from '../api/admin-meetings.api.ts'
import styles from './AdminMeetings.module.scss'

const STATUSES: MeetingStatus[] = ['SCHEDULED', 'ACTIVE', 'ENDED', 'CANCELLED']

export const AdminMeetingList = ({ currentUserId }: { currentUserId: string }) => {
  const { i18n, t } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const status = STATUSES.find((option) => option === searchParams.get('status'))
  const page = Math.max((Number.parseInt(searchParams.get('page') ?? '', 10) || 1) - 1, 0)
  const query = useAdminMeetingsQuery(currentUserId, status, page)
  const data = query.data

  const show = (nextStatus: MeetingStatus | undefined, nextPage: number) => {
    const next = new URLSearchParams()
    if (nextStatus) next.set('status', nextStatus)
    if (nextPage > 0) next.set('page', String(nextPage + 1))
    setSearchParams(next, { replace: true })
  }

  useEffect(() => {
    if (!data || query.isPlaceholderData || page === 0 || page < data.totalPages) return
    const next = new URLSearchParams(searchParams)
    next.set('page', String(Math.max(data.totalPages, 1)))
    setSearchParams(next, { replace: true })
  }, [data, page, query.isPlaceholderData, searchParams, setSearchParams])

  if (getApiError(query.error)?.status === 403) {
    return (
      <p className="form-error" role="alert">
        {t('adminMeetings.forbidden')}
      </p>
    )
  }

  return (
    <>
      <div aria-label={t('adminMeetings.filters')} className={`segmented ${styles.filters}`} role="tablist">
        {[undefined, ...STATUSES].map((option) => (
          <button
            aria-selected={status === option}
            className={status === option ? 'is-active' : ''}
            key={option ?? 'ALL'}
            onClick={() => show(option, 0)}
            role="tab"
            type="button"
          >
            {t(option ? `meetingStatus.${option}` : 'adminMeetings.all')}
          </button>
        ))}
      </div>

      {query.isPending && <p className="meeting-list-empty">{t('meetings.loading')}</p>}
      {query.isError && (
        <p className="form-error" role="alert">
          {t('meetings.loadFailed')}
        </p>
      )}
      {data && data.items.length === 0 && <p className="meeting-list-empty">{t('adminMeetings.empty')}</p>}

      {data && data.items.length > 0 && (
        <ul className={styles.list}>
          {data.items.map((meeting) => (
            <li className={styles.row} key={meeting.id}>
              <div className={styles.copy}>
                <strong>{meeting.title}</strong>
                <span>{meeting.publicCode}</span>
                <span>
                  {meeting.scheduledStartAt
                    ? t('adminMeetings.scheduledAt', {
                        date: formatDateTime(meeting.scheduledStartAt, i18n.language),
                      })
                    : t('adminMeetings.createdAt', { date: formatDateTime(meeting.createdAt, i18n.language) })}
                </span>
              </div>
              <span className={`status-badge status-${meeting.status.toLowerCase()}`}>
                {t(`meetingStatus.${meeting.status}`)}
              </span>
              <Link
                className="meeting-list-link"
                state={{ listSearch: searchParams.toString() }}
                to={`/admin/meetings/${encodeURIComponent(meeting.id)}`}
              >
                {t('meetings.details')}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {data && data.totalPages > 0 && (
        <Pagination
          nextDisabled={query.isPlaceholderData}
          onChange={(nextPage) => show(status, nextPage)}
          page={page}
          totalElements={data.totalElements}
          totalPages={data.totalPages}
        />
      )}
    </>
  )
}
