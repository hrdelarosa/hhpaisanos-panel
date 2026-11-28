export interface AuthenticatedUserResponse {
  id: string
  username: string
  fullName: string
}

export interface LoginRequest {
  username: string
  password: string
}

export interface SessionResponse {
  id: string
  createdAt: string
  lastActivityAt: string
  idleExpiresAt: string
  absoluteExpiresAt: string
  revokedAt: string | null
  revokedReason: string | null
  ipAddress: string | null
  userAgent: string | null
  isCurrent: boolean
}

export type SessionsResponse = SessionResponse[]
export type LoginResponse = AuthenticatedUserResponse
export type AuthMeResponse = AuthenticatedUserResponse
