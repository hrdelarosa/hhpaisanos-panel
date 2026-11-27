export interface ChangePasswordData {
  userId: string;
  sessionId: string;
  expectedPasswordHash: string;
  newPasswordHash: string;
  changedAt: Date;
}

export abstract class AuthRepository {
  abstract changePassword(data: ChangePasswordData): Promise<boolean>;
}
