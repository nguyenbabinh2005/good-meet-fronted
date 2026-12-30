import { Lock, LockOpen } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatDateTime } from '../../../shared/lib/date-time'
import { Button } from '../../../shared/ui/button'
import type { AdminUser } from '../model/types.ts'
import styles from './UserTable.module.scss'

type UserTableProps = {
  currentUserId: string
  disabled: boolean
  onToggleLock: (user: AdminUser) => void
  users: AdminUser[]
}

export const UserTable = ({ currentUserId, disabled, onToggleLock, users }: UserTableProps) => {
  const { i18n, t } = useTranslation()

  return (
    <ul className={styles.list}>
      {users.map((user) => {
        const isSelf = user.id === currentUserId
        const action = user.locked ? 'unlock' : 'lock'
        return (
          <li className={styles.row} key={user.id}>
            <div className={styles.identity}>
              <strong>
                {user.displayName}
                {isSelf && <span className={styles.self}> ({t('adminUsers.you')})</span>}
              </strong>
              <span>{user.email}</span>
              <span>{t('adminUsers.createdAt', { date: formatDateTime(user.createdAt, i18n.language) })}</span>
            </div>
            <div className={styles.badges}>
              {user.roles.map((role) => (
                <span className="status-badge" key={role}>
                  {role}
                </span>
              ))}
              <span className={user.locked ? styles.locked : styles.active}>
                {t(user.locked ? 'adminUsers.locked' : 'adminUsers.active')}
              </span>
            </div>
            <Button
              aria-label={t(`adminUsers.${action}Named`, { name: user.displayName })}
              className={styles.action}
              disabled={disabled || (isSelf && !user.locked)}
              onClick={() => onToggleLock(user)}
              size="sm"
              variant="outline"
            >
              {user.locked ? <LockOpen aria-hidden="true" size={15} /> : <Lock aria-hidden="true" size={15} />}
              {t(`adminUsers.${action}`)}
            </Button>
          </li>
        )
      })}
    </ul>
  )
}
