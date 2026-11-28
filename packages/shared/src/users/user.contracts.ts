import type { PaginatedResponse } from '../common'

export const USER_CONSTRAINTS = {
  username: { minLength: 3, maxLength: 50 },
  fullName: { minLength: 3, maxLength: 150 },
  createPassword: { minLength: 8, maxLength: 128 },
  changePassword: { minLength: 15, maxLength: 128 },
} as const

export interface ChangeUserPasswordRequest {
  password: string
}

export interface ChangeUserStatusRequest {
  isActive: boolean
}

export interface CreateUserRequest {
  username: string
  fullName: string
  password: string
}

export interface UpdateUserRequest {
  username?: string
  fullName?: string
}

export interface UserResponse {
  id: string
  username: string
  fullName: string
  isActive: boolean
  lastLoginAt: string | null
  createdAt: string
  updatedAt: string
}

export type UsersResponse = PaginatedResponse<UserResponse>
