import { Power } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '../../../shared/api/api-error'
import { formatDateTime } from '../../../shared/lib/date-time'
import { Button } from '../../../shared/ui/button'
import { useAdminMeetingQuery, useForceEndMeetingMutation } from '../api/admin-meetings.api.ts'
import type { AdminParticipant } from '../model/types.ts'
import styles from './AdminMeetings.module.scss'

type AdminMeetingDetailProps = { currentUserId: string; meetingId: string }

const loadErrorKey = (status: number | undefined) => {
  if (status === 403) return 'adminMeetings.forbidden'
  if (status === 404) return 'adminMeetings.notFound'
  return 'adminMeetings.detailFailed'
}

export const AdminMeetingDetail = ({ currentUserId, meetingId }: AdminMeetingDetailProps) => {
  const { i18n, t } = useTranslation()
  const query = useAdminMeetingQuery(currentUserId, meetingId)
  const forceEnd = useForceEndMeetingMutation()

  if (query.isPending) return <p className="meeting-list-empty">{t('adminMeetings.detailLoading')}</p>
  if (!query.data) {
    return (
      <p className="form-error" role="alert">
        {t(loadErrorKey(getApiError(query.error)?.status))}
      </p>
    )
  }

  const { host, meeting, participants, sessions } = query.data
  const byId = new Map(participants.map((participant) => [participant.id, participant]))
  const date = (value: string) => formatDateTime(value, i18n.language)
  const describe = (participant: AdminParticipant) => t(`adminMeetings.role.${participant.role}`)

  const end = () => {
    if (!window.confirm(t('adminMeetings.confirmEnd', { title: meeting.title }))) return
    forceEnd.mutate({ actorId: currentUserId, meetingId })
  }

  return (
    <>
      <div className={styles.heading}>
        <h1>{meeting.title}</h1>
        <span className={`status-badge status-${meeting.status.toLowerCase()}`}>
          {t(`meetingStatus.${meeting.status}`)}
        </span>
      </div>

      <dl className={styles.facts}>
        <dt>{t('adminMeetings.code')}</dt>
        <dd>{meeting.publicCode}</dd>
        <dt>{t('adminMeetings.host')}</dt>
        <dd>{host?.displayName ?? t('adminMeetings.noHost')}</dd>
        <dt>{t('adminMeetings.created')}</dt>
        <dd>{date(meeting.createdAt)}</dd>
        {meeting.scheduledStartAt && meeting.scheduledEndAt && (
          <>
            <dt>{t('adminMeetings.schedule')}</dt>
            <dd>
              {date(meeting.scheduledStartAt)} → {date(meeting.scheduledEndAt)}
            </dd>
          </>
        )}
      </dl>

      {meeting.status === 'ACTIVE' && (
        <Button className={styles.end} disabled={forceEnd.isPending} onClick={end} variant="outline">
          <Power aria-hidden="true" size={16} />
          {t('adminMeetings.forceEnd')}
        </Button>
      )}
      {forceEnd.isError && (
        <p className="form-error" role="alert">
          {t(
            getApiError(forceEnd.error)?.status === 409
              ? 'adminMeetings.notInProgress'
              : 'adminMeetings.endFailed',
          )}
        </p>
      )}

      <h2 className={styles.section}>{t('adminMeetings.participants', { total: participants.length })}</h2>
      {participants.length === 0 && <p className="meeting-list-empty">{t('adminMeetings.noParticipants')}</p>}
      <ul className={styles.list}>
        {participants.map((participant) => (
          <li className={styles.person} key={participant.id}>
            <span>{participant.displayName}</span>
            <span className="status-badge">{describe(participant)}</span>
          </li>
        ))}
      </ul>

      <h2 className={styles.section}>{t('adminMeetings.sessions', { total: sessions.length })}</h2>
      {sessions.length === 0 && <p className="meeting-list-empty">{t('adminMeetings.noSessions')}</p>}
      <ul className={styles.list}>
        {sessions.map((session) => (
          <li className={styles.session} key={session.id}>
            <strong>
              {date(session.startedAt)} → {session.endedAt ? date(session.endedAt) : t('adminMeetings.ongoing')}
            </strong>
            {session.attendances.length === 0 && (
              <p className="meeting-list-empty">{t('adminMeetings.noAttendance')}</p>
            )}
            <ul className={styles.list}>
              {session.attendances.map((attendance) => (
                <li className={styles.person} key={`${attendance.participantId}-${attendance.joinedAt}`}>
                  <span>
                    {byId.get(attendance.participantId)?.displayName ?? t('adminMeetings.unknownParticipant')}
                  </span>
                  <span className="detail-hint">
                    {date(attendance.joinedAt)} →{' '}
                    {attendance.leftAt ? date(attendance.leftAt) : t('adminMeetings.stillIn')}
                  </span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </>
  )
}
