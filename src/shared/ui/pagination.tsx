import { useTranslation } from 'react-i18next'
import { Button } from './button'
import styles from './pagination.module.scss'

type PaginationProps = {
  nextDisabled?: boolean
  onChange: (page: number) => void
  page: number
  totalElements: number
  totalPages: number
}

export const Pagination = ({ nextDisabled, onChange, page, totalElements, totalPages }: PaginationProps) => {
  const { t } = useTranslation()

  return (
    <div className={styles.pagination}>
      <span className="detail-hint">{t('pagination.total', { total: totalElements })}</span>
      <div className={styles.controls}>
        <Button disabled={page === 0} onClick={() => onChange(page - 1)} size="sm" variant="outline">
          {t('pagination.previous')}
        </Button>
        <span className="detail-hint">{t('pagination.page', { page: page + 1, totalPages })}</span>
        <Button
          disabled={nextDisabled || page + 1 >= totalPages}
          onClick={() => onChange(page + 1)}
          size="sm"
          variant="outline"
        >
          {t('pagination.next')}
        </Button>
      </div>
    </div>
  )
}
