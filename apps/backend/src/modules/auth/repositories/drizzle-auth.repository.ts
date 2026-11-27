import { Injectable } from '@nestjs/common';
import { and, eq, gt, isNull, exists } from 'drizzle-orm';
import { DatabaseService } from '../../../database/database.service';
import { sessions, users } from '../../../database/schema';
import { AuditService } from '../../audit/audit.service';
import { AuditAction } from '../../audit/constants/audit-actions';
import { AuditEntityType } from '../../audit/constants/audit-entity-types';
import { AuthRepository, type ChangePasswordData } from './auth.repository';

@Injectable()
export class DrizzleAuthRepository implements AuthRepository {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly auditService: AuditService,
  ) {}

  async changePassword(data: ChangePasswordData): Promise<boolean> {
    return this.databaseService.db.transaction(async (tx) => {
      const activeSession = tx
        .select({ id: sessions.id })
        .from(sessions)
        .where(
          and(
            eq(sessions.id, data.sessionId),
            eq(sessions.userId, data.userId),
            isNull(sessions.revokedAt),
            gt(sessions.idleExpiresAt, data.changedAt),
            gt(sessions.absoluteExpiresAt, data.changedAt),
          ),
        );

      const [updatedUser] = await tx
        .update(users)
        .set({
          password: data.newPasswordHash,
          updatedAt: data.changedAt,
        })
        .where(
          and(
            eq(users.id, data.userId),
            eq(users.isActive, true),
            eq(users.password, data.expectedPasswordHash),
            exists(activeSession),
          ),
        )
        .returning({
          id: users.id,
        });

      if (!updatedUser) return false;

      const revokedSessions = await tx
        .update(sessions)
        .set({
          revokedAt: data.changedAt,
          revokedBy: data.userId,
          revokedReason: 'PASSWORD_CHANGED',
        })
        .where(
          and(eq(sessions.userId, data.userId), isNull(sessions.revokedAt)),
        )
        .returning({
          id: sessions.id,
        });

      await this.auditService.append(
        {
          userId: data.userId,
          sessionId: data.sessionId,
          action: AuditAction.PASSWORD_CHANGED,
          entityType: AuditEntityType.USER,
          entityId: data.userId,
          newValues: {
            revokedSessionsCount: revokedSessions.length,
          },
        },
        tx,
      );

      return true;
    });
  }
}
