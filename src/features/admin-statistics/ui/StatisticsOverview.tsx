import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '../../../shared/api/api-error'
import { useStatisticsQuery } from '../api/statistics.api.ts'
import styles from './StatisticsOverview.module.scss'

const RANGES = [7, 30, 90]
const TOTALS = ['totalUsers', 'totalMeetings', 'activeRooms'] as const

export const StatisticsOverview = ({ currentUserId }: { currentUserId: string }) => {
  const { i18n, t } = useTranslation()
  const [days, setDays] = useState(30)
  const query = useStatisticsQuery(currentUserId, days)

  if (query.isPending) return <p className="meeting-list-empty">{t('adminStatistics.loading')}</p>
  if (!query.data) {
    return (
      <p className="form-error" role="alert">
        {t(getApiError(query.error)?.status === 403 ? 'admin.forbidden' : 'adminStatistics.loadFailed')}
      </p>
    )
  }

  const { meetingsPerDay } = query.data
  const peak = Math.max(1, ...meetingsPerDay.map((day) => day.meetings))
  const formatter = new Intl.DateTimeFormat(i18n.language, { day: '2-digit', month: '2-digit' })
  const label = (value: string) => formatter.format(new Date(`${value}T00:00:00`))

  return (
    <>
      <dl className={styles.totals}>
        {TOTALS.map((key) => (
          <div key={key}>
            <dt>{t(`adminStatistics.${key}`)}</dt>
            <dd>{query.data[key].toLocaleString(i18n.language)}</dd>
          </div>
        ))}
      </dl>

      <div className={styles.heading}>
        <h2>{t('adminStatistics.perDay')}</h2>
        <div aria-label={t('adminStatistics.range')} className="segmented" role="tablist">
          {RANGES.map((range) => (
            <button
              aria-selected={days === range}
              className={days === range ? 'is-active' : ''}
              key={range}
              onClick={() => setDays(range)}
              role="tab"
              type="button"
            >
              {t('adminStatistics.days', { total: range })}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.scroll}>
        <ul className={styles.chart}>
          {meetingsPerDay.map((day) => {
            const description = t('adminStatistics.bar', { date: label(day.date), total: day.meetings })
            return (
              <li aria-label={description} key={day.date} title={description}>
                <span className={styles.value}>{day.meetings || ''}</span>
                <span className={styles.track}>
                  <span className={styles.bar} style={{ height: `${(day.meetings / peak) * 100}%` }} />
                </span>
              </li>
            )
          })}
        </ul>
        {meetingsPerDay.length > 0 && (
          <div className={styles.axis}>
            <span>{label(meetingsPerDay[0]!.date)}</span>
            <span>{label(meetingsPerDay[meetingsPerDay.length - 1]!.date)}</span>
          </div>
        )}
      </div>
    </>
  )
}
