export interface AuthenticatedUserResponse {
  id: string
  username: string
  fullName: string
}

export interface LoginRequest {
  username: string
  password: string
}

export type LoginResponse = AuthenticatedUserResponse
export type AuthMeResponse = AuthenticatedUserResponse
