import { Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiError } from '../../../shared/api/api-error'
import { Pagination } from '../../../shared/ui/pagination'
import { useAdminUsersQuery, useSetUserLockedMutation } from '../api/admin-users.api.ts'
import type { AdminUser } from '../model/types.ts'
import { UserTable } from './UserTable.tsx'

const SEARCH_DELAY_MS = 300

export const UserManagement = ({ currentUserId }: { currentUserId: string }) => {
  const { t } = useTranslation()
  const [input, setInput] = useState('')
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(0)
  const query = useAdminUsersQuery(currentUserId, keyword, page)
  const setLocked = useSetUserLockedMutation()

  useEffect(() => {
    const next = input.trim()
    if (next === keyword) return
    const timer = window.setTimeout(() => {
      setKeyword(next)
      setPage(0)
    }, SEARCH_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [input, keyword])

  const toggleLock = (user: AdminUser) => {
    const confirmKey = user.locked ? 'adminUsers.confirmUnlock' : 'adminUsers.confirmLock'
    if (!window.confirm(t(confirmKey, { name: user.displayName }))) return
    setLocked.mutate({ actorId: currentUserId, locked: !user.locked, userId: user.id })
  }

  if (getApiError(query.error)?.status === 403) {
    return (
      <p className="form-error" role="alert">
        {t('adminUsers.forbidden')}
      </p>
    )
  }

  const data = query.data

  return (
    <>
      <div className="room-input-shell">
        <Search aria-hidden="true" size={18} />
        <input
          aria-label={t('adminUsers.search')}
          onChange={(event) => setInput(event.target.value)}
          placeholder={t('adminUsers.search')}
          type="search"
          value={input}
        />
      </div>

      {setLocked.isError && (
        <p className="form-error" role="alert">
          {t('adminUsers.updateFailed')}
        </p>
      )}
      {query.isPending && <p className="meeting-list-empty">{t('adminUsers.loading')}</p>}
      {query.isError && (
        <p className="form-error" role="alert">
          {t('adminUsers.loadFailed')}
        </p>
      )}

      {data && data.items.length === 0 && <p className="meeting-list-empty">{t('adminUsers.empty')}</p>}
      {data && data.items.length > 0 && (
        <UserTable
          currentUserId={currentUserId}
          disabled={setLocked.isPending}
          onToggleLock={toggleLock}
          users={data.items}
        />
      )}

      {data && data.totalPages > 0 && (
        <Pagination
          nextDisabled={query.isPlaceholderData}
          onChange={setPage}
          page={page}
          totalElements={data.totalElements}
          totalPages={data.totalPages}
        />
      )}
    </>
  )
}
