import { Injectable, Logger } from '@nestjs/common';
import { CryptoService } from '../../common/crypto/crypto.service';
import { AuditService } from '../audit/audit.service';
import { AuditAction } from '../audit/constants/audit-actions';
import { AuditEntityType } from '../audit/constants/audit-entity-types';
import { UsersRepository } from '../users/repositories/users.repository';
import { SessionsService } from '../sessions/sessions.service';
import type { LoginMetadata } from '../sessions/types/session.types';
import type { LoginDto } from './dto/login.dto';
import type { ChangePasswordDto } from './dto/change-password.dto';
import type { AuthenticatedUserModel } from './models/authenticated-user.model';
import { AuthRepository } from './repositories/auth.repository';
import {
  CredentialsChangedError,
  InvalidCredentialsError,
  InvalidCurrentPasswordError,
  PasswordUnchangedError,
} from './auth.errors';

const DUMMY_PASSWORD_HASH =
  '$argon2id$v=19$m=65536,p=4,t=3$0mosfeQ81C9JgkRsqo4BLA$dUY8sTr3KtSDaIiun2tiLnhW4BL+VLLClwR+3hxZ1Q4';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly sessionsService: SessionsService,
    private readonly cryptoService: CryptoService,
    private readonly auditService: AuditService,
    private readonly authRepository: AuthRepository,
  ) {}

  async login(dto: LoginDto, metadata: LoginMetadata) {
    const user = await this.usersRepository.findByUsernameWithPassword(
      dto.username,
    );

    const passwordMatches = await this.cryptoService.verifyPassword(
      dto.password,
      user?.passwordHash ?? DUMMY_PASSWORD_HASH,
    );

    if (!user?.isActive || !passwordMatches) {
      await this.auditFailedLogin(dto.username, user?.id, metadata);

      throw new InvalidCredentialsError();
    }

    const result = await this.sessionsService.createLoginSession(
      user,
      metadata,
    );

    if (!result) {
      await this.auditFailedLogin(dto.username, user.id, metadata);

      throw new InvalidCredentialsError();
    }

    return result;
  }

  async changePassword(
    actor: AuthenticatedUserModel,
    dto: ChangePasswordDto,
  ): Promise<void> {
    const user = await this.usersRepository.findByIdWithPassword(actor.userId);

    if (!user?.isActive) {
      throw new InvalidCredentialsError();
    }

    const passwordMatches = await this.cryptoService.verifyPassword(
      dto.currentPassword,
      user.passwordHash,
    );

    if (!passwordMatches) {
      throw new InvalidCurrentPasswordError();
    }

    if (dto.currentPassword === dto.newPassword) {
      throw new PasswordUnchangedError();
    }

    const newPasswordHash = await this.cryptoService.hashPassword(
      dto.newPassword,
    );

    const updated = await this.authRepository.changePassword({
      userId: actor.userId,
      sessionId: actor.sessionId,
      expectedPasswordHash: user.passwordHash,
      newPasswordHash,
      changedAt: new Date(),
    });

    if (!updated) {
      throw new CredentialsChangedError();
    }
  }

  private async auditFailedLogin(
    username: string,
    userId: string | undefined,
    metadata: LoginMetadata,
  ): Promise<void> {
    try {
      await this.auditService.append({
        userId: userId ?? null,
        action: AuditAction.LOGIN_FAILED,
        entityType: AuditEntityType.AUTH,
        newValues: {
          username,
        },
        ipAddress: metadata.ipAddress,
        userAgent: metadata.userAgent,
      });
    } catch {
      this.logger.warn('Failed to record login failure audit event');
    }
  }
}
