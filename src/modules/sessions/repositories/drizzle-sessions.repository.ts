import { Injectable } from '@nestjs/common';
import { and, desc, eq, gt, gte, isNull, lte, sql } from 'drizzle-orm';
import { DatabaseService } from '../../../database/database.service';
import { sessions, users } from '../../../database/schema';
import { AuditService } from '../../audit/audit.service';
import { AuditAction } from '../../audit/constants/audit-actions';
import { AuditEntityType } from '../../audit/constants/audit-entity-types';
import type {
  AuthenticatedSessionModel,
  SessionModel,
} from '../models/session.model';
import type {
  CreateLoginSessionData,
  RevokeSessionData,
  RevokeUserSessionsData,
} from '../types/session.types';
import { SessionsRepository } from './sessions.repository';

const sessionColumns = {
  id: sessions.id,
  userId: sessions.userId,
  createdAt: sessions.createdAt,
  lastActivityAt: sessions.lastActivityAt,
  idleExpiresAt: sessions.idleExpiresAt,
  absoluteExpiresAt: sessions.absoluteExpiresAt,
  revokedAt: sessions.revokedAt,
  revokedBy: sessions.revokedBy,
  revokedReason: sessions.revokedReason,
  ipAddress: sessions.ipAddress,
  userAgent: sessions.userAgent,
};

const userColumns = {
  id: users.id,
  username: users.username,
  fullName: users.fullName,
};

@Injectable()
export class DrizzleSessionsRepository implements SessionsRepository {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly auditService: AuditService,
  ) {}

  async createLoginSession(
    data: CreateLoginSessionData,
  ): Promise<AuthenticatedSessionModel | null> {
    return this.databaseService.db.transaction(async (tx) => {
      const [user] = await tx
        .update(users)
        .set({
          lastLoginAt: data.createdAt,
          updatedAt: data.createdAt,
        })
        .where(
          and(
            eq(users.id, data.userId),
            eq(users.isActive, true),
            eq(users.password, data.expectedPasswordHash),
          ),
        )
        .returning(userColumns);

      if (!user) return null;

      const [session] = await tx
        .insert(sessions)
        .values({
          id: data.id,
          userId: data.userId,
          tokenHash: data.tokenHash,
          createdAt: data.createdAt,
          lastActivityAt: data.createdAt,
          idleExpiresAt: data.idleExpiresAt,
          absoluteExpiresAt: data.absoluteExpiresAt,
          ipAddress: data.ipAddress,
          userAgent: data.userAgent,
        })
        .returning(sessionColumns);

      if (!session) {
        throw new Error('Failed to create session');
      }

      await this.auditService.append(
        {
          userId: data.userId,
          sessionId: data.id,
          action: AuditAction.LOGIN,
          entityType: AuditEntityType.AUTH,
          entityId: data.userId,
          newValues: {
            username: user.username,
          },
          ipAddress: data.ipAddress,
          userAgent: data.userAgent,
        },
        tx,
      );

      return {
        ...session,
        user,
      };
    });
  }

  async findAuthenticatedByTokenHash(
    tokenHash: string,
    now: Date,
  ): Promise<AuthenticatedSessionModel | null> {
    const [row] = await this.databaseService.db
      .select({
        session: sessionColumns,
        user: userColumns,
      })
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(
        and(
          eq(sessions.tokenHash, tokenHash),
          isNull(sessions.revokedAt),
          gt(sessions.idleExpiresAt, now),
          gt(sessions.absoluteExpiresAt, now),
          eq(users.isActive, true),
        ),
      )
      .limit(1);

    if (!row) return null;

    return {
      ...row.session,
      user: row.user,
    };
  }

  async findAllForUser(userId: string): Promise<SessionModel[]> {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    return this.databaseService.db
      .select(sessionColumns)
      .from(sessions)
      .where(
        and(eq(sessions.userId, userId), gte(sessions.createdAt, sevenDaysAgo)),
      )
      .orderBy(desc(sessions.createdAt));
  }

  async findByIdForUser(
    sessionId: string,
    userId: string,
  ): Promise<SessionModel | null> {
    const [session] = await this.databaseService.db
      .select(sessionColumns)
      .from(sessions)
      .where(and(eq(sessions.id, sessionId), eq(sessions.userId, userId)))
      .limit(1);

    return session ?? null;
  }

  async touch(
    session: SessionModel,
    now: Date,
    idleMinutes: number,
  ): Promise<boolean> {
    const idleExpiresAt = new Date(
      Math.min(
        now.getTime() + idleMinutes * 60_000,
        session.absoluteExpiresAt.getTime(),
      ),
    );

    const activeConditions = and(
      eq(sessions.id, session.id),
      eq(sessions.userId, session.userId),
      isNull(sessions.revokedAt),
      gt(sessions.idleExpiresAt, now),
      gt(sessions.absoluteExpiresAt, now),
      sql`EXISTS (
        SELECT 1
        FROM ${users}
        WHERE ${users.id} = ${sessions.userId}
          AND ${users.isActive} = 1
      )`,
    );

    const [updated] = await this.databaseService.db
      .update(sessions)
      .set({
        lastActivityAt: now,
        idleExpiresAt,
      })
      .where(and(activeConditions, lte(sessions.lastActivityAt, now)))
      .returning({
        id: sessions.id,
      });

    if (updated) return true;

    // Otra petición concurrente pudo actualizar
    // la actividad con una fecha más reciente.
    const [activeSession] = await this.databaseService.db
      .select({ id: sessions.id })
      .from(sessions)
      .where(activeConditions)
      .limit(1);

    return Boolean(activeSession);
  }

  async revoke(data: RevokeSessionData): Promise<boolean> {
    return this.databaseService.db.transaction(async (tx) => {
      const [revoked] = await tx
        .update(sessions)
        .set({
          revokedAt: data.revokedAt,
          revokedBy: data.revokedBy,
          revokedReason: data.revokedReason,
        })
        .where(
          and(
            eq(sessions.id, data.sessionId),
            eq(sessions.userId, data.userId),
            isNull(sessions.revokedAt),
          ),
        )
        .returning({
          id: sessions.id,
        });

      if (!revoked) return false;

      await this.auditService.append(
        {
          userId: data.revokedBy,
          sessionId: data.actorSessionId,

          action:
            data.revokedReason === 'LOGOUT'
              ? AuditAction.LOGOUT
              : AuditAction.SESSION_REVOKED,

          entityType: AuditEntityType.SESSION,
          entityId: data.sessionId,

          newValues: {
            revokedReason: data.revokedReason,
          },
        },
        tx,
      );

      return true;
    });
  }

  async revokeAllForUser(data: RevokeUserSessionsData): Promise<boolean> {
    return this.databaseService.db.transaction(async (tx) => {
      const revoked = await tx
        .update(sessions)
        .set({
          revokedAt: data.revokedAt,
          revokedBy: data.revokedBy,
          revokedReason: data.revokedReason,
        })
        .where(
          and(eq(sessions.userId, data.userId), isNull(sessions.revokedAt)),
        )
        .returning({
          id: sessions.id,
        });

      if (revoked.length === 0) return false;

      await this.auditService.append(
        {
          userId: data.revokedBy,
          sessionId: data.actorSessionId,

          action:
            data.revokedReason === 'LOGOUT_ALL'
              ? AuditAction.LOGOUT_ALL
              : AuditAction.SESSION_REVOKED,

          entityType: AuditEntityType.SESSION,
          entityId: data.userId,

          newValues: {
            revokedReason: data.revokedReason,
            revokedCount: revoked.length,
          },
        },
        tx,
      );

      return true;
    });
  }
}
