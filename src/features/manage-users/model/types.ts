export type AdminUser = {
  createdAt: string
  displayName: string
  email: string
  id: string
  locked: boolean
  roles: string[]
}

export type AdminUserPage = {
  items: AdminUser[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}
