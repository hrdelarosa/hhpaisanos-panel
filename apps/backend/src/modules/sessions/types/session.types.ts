export type SessionRevocationReason =
  | 'LOGOUT'
  | 'LOGOUT_ALL'
  | 'SESSION_REVOKED'
  | 'USER_DEACTIVATED'
  | 'PASSWORD_CHANGED'
  | 'PASSWORD_RESET';

export interface LoginMetadata {
  ipAddress: string | null;
  userAgent: string | null;
}

export interface CreateLoginSessionData extends LoginMetadata {
  id: string;
  userId: string;
  expectedPasswordHash: string;
  tokenHash: string;
  createdAt: Date;
  idleExpiresAt: Date;
  absoluteExpiresAt: Date;
}

export interface RevokeSessionData {
  sessionId: string;
  userId: string;
  revokedAt: Date;
  revokedBy: string;
  revokedReason: SessionRevocationReason;
  actorSessionId: string;
}

export interface RevokeUserSessionsData {
  userId: string;
  revokedAt: Date;
  revokedBy: string;
  revokedReason: SessionRevocationReason;
  actorSessionId: string;
}
