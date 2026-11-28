export interface UserResponse {
  id: string
  username: string
  fullName: string
  isActive: boolean
  lastLoginAt: string | null
  createdAt: string
  updatedAt: string
}
