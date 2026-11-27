import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  generateSessionToken,
  hashSessionToken,
  isValidSessionTokenFormat,
} from '../../common/crypto/session-token.util';
import { generateUuidV7 } from '../../common/utils/generate-uuid-v7.util';
import type { AuthenticatedUserModel } from '../auth/models/authenticated-user.model';
import type { UserWithPasswordModel } from '../users/models/user.model';
import type {
  AuthenticatedSessionModel,
  SessionModel,
} from './models/session.model';
import type { LoginMetadata } from './types/session.types';
import { SessionsRepository } from './repositories/sessions.repository';

@Injectable()
export class SessionsService {
  private readonly idleMinutes: number;
  private readonly absoluteMinutes: number;

  constructor(
    private readonly sessionsRepository: SessionsRepository,
    configService: ConfigService,
  ) {
    this.idleMinutes = configService.getOrThrow<number>(
      'auth.sessionIdleMinutes',
    );

    this.absoluteMinutes = configService.getOrThrow<number>(
      'auth.sessionAbsoluteMinutes',
    );

    if (
      !Number.isSafeInteger(this.idleMinutes) ||
      !Number.isSafeInteger(this.absoluteMinutes) ||
      this.idleMinutes <= 0 ||
      this.absoluteMinutes < this.idleMinutes
    ) {
      throw new Error('Invalid session configuration');
    }
  }

  async createLoginSession(
    user: UserWithPasswordModel,
    metadata: LoginMetadata,
  ): Promise<{
    token: string;
    absoluteExpiresAt: Date;
    user: AuthenticatedUserModel;
  } | null> {
    const now = new Date();

    const token = generateSessionToken();

    const absoluteExpiresAt = new Date(
      now.getTime() + this.absoluteMinutes * 60_000,
    );

    const idleExpiresAt = new Date(
      Math.min(
        now.getTime() + this.idleMinutes * 60_000,
        absoluteExpiresAt.getTime(),
      ),
    );

    const session = await this.sessionsRepository.createLoginSession({
      id: generateUuidV7(),
      userId: user.id,
      expectedPasswordHash: user.passwordHash,
      tokenHash: hashSessionToken(token),
      createdAt: now,
      idleExpiresAt,
      absoluteExpiresAt,
      ipAddress: metadata.ipAddress?.slice(0, 45) ?? null,
      userAgent: metadata.userAgent?.slice(0, 500) ?? null,
    });

    if (!session) return null;

    return {
      token,
      absoluteExpiresAt,
      user: this.toAuthenticatedUser(session),
    };
  }

  async authenticateToken(token: unknown): Promise<AuthenticatedUserModel> {
    if (!isValidSessionTokenFormat(token)) {
      throw new UnauthorizedException('No autenticado');
    }

    const session = await this.sessionsRepository.findAuthenticatedByTokenHash(
      hashSessionToken(token),
      new Date(),
    );

    if (!session) {
      throw new UnauthorizedException('No autenticado');
    }

    const isStillValid = await this.sessionsRepository.touch(
      session,
      new Date(),
      this.idleMinutes,
    );

    if (!isStillValid) {
      throw new UnauthorizedException('No autenticado');
    }

    return this.toAuthenticatedUser(session);
  }

  findAllForUser(userId: string): Promise<SessionModel[]> {
    return this.sessionsRepository.findAllForUser(userId);
  }

  async findByIdForUser(
    sessionId: string,
    userId: string,
  ): Promise<SessionModel> {
    const session = await this.sessionsRepository.findByIdForUser(
      sessionId,
      userId,
    );

    if (!session) {
      throw new NotFoundException('Sesión no encontrada');
    }

    return session;
  }

  async revokeCurrent(user: AuthenticatedUserModel): Promise<void> {
    await this.sessionsRepository.revoke({
      sessionId: user.sessionId,
      userId: user.userId,
      revokedAt: new Date(),
      revokedBy: user.userId,
      revokedReason: 'LOGOUT',
      actorSessionId: user.sessionId,
    });
  }

  async revokeForUser(
    sessionId: string,
    user: AuthenticatedUserModel,
  ): Promise<void> {
    const session = await this.findByIdForUser(sessionId, user.userId);

    if (session.revokedAt) return;

    await this.sessionsRepository.revoke({
      sessionId,
      userId: user.userId,
      revokedAt: new Date(),
      revokedBy: user.userId,

      revokedReason:
        sessionId === user.sessionId ? 'LOGOUT' : 'SESSION_REVOKED',

      actorSessionId: user.sessionId,
    });
  }

  async revokeAllForUser(user: AuthenticatedUserModel): Promise<void> {
    await this.sessionsRepository.revokeAllForUser({
      userId: user.userId,
      revokedAt: new Date(),
      revokedBy: user.userId,
      revokedReason: 'LOGOUT_ALL',
      actorSessionId: user.sessionId,
    });
  }

  private toAuthenticatedUser(
    session: AuthenticatedSessionModel,
  ): AuthenticatedUserModel {
    return {
      userId: session.user.id,
      sessionId: session.id,
      username: session.user.username,
      fullName: session.user.fullName,
    };
  }
}
