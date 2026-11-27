import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { CryptoService } from '../../common/crypto/crypto.service';
import { assertChanges } from '../../common/dto/operational-fields';
import { generateUuidV7 } from '../../common/utils/generate-uuid-v7.util';
import { normalizeUsername } from '../../common/utils/normalize-username.util';
import { DatabaseService } from '../../database/database.service';
import type { DatabaseExecutor } from '../../database/types/database.types';
import { AuditService } from '../audit/audit.service';
import { AuditAction } from '../audit/constants/audit-actions';
import { AuditEntityType } from '../audit/constants/audit-entity-types';
import type { AuthenticatedUserModel } from '../auth/models/authenticated-user.model';
import type { ChangeUserPasswordDto } from './dto/change-user-password.dto';
import type { ChangeUserStatusDto } from './dto/change-user-status.dto';
import type { CreateUserDto } from './dto/create-user.dto';
import type { ListUsersQueryDto } from './dto/list-users-query.dto';
import type { UpdateUserDto } from './dto/update-user.dto';
import type { UserModel } from './models/user.model';
import { UsersRepository } from './repositories/users.repository';
import { UsernameAlreadyExistsError, UserNotFoundError } from './users.errors';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly cryptoService: CryptoService,
    private readonly databaseService: DatabaseService,
    private readonly auditService: AuditService,
  ) {}

  async findById(id: string, db?: DatabaseExecutor): Promise<UserModel> {
    const user = await this.usersRepository.findById(id, db);

    if (!user) throw new UserNotFoundError();

    return user;
  }

  async findByUsername(username: string): Promise<UserModel | null> {
    return this.usersRepository.findByUsername(normalizeUsername(username));
  }

  findAll(query: ListUsersQueryDto) {
    return this.usersRepository.findAll(query);
  }

  async create(
    dto: CreateUserDto,
    actor?: AuthenticatedUserModel,
  ): Promise<UserModel> {
    const existingUser = await this.usersRepository.findByUsername(
      dto.username,
    );

    if (existingUser) throw new UsernameAlreadyExistsError();

    const passwordHash = await this.cryptoService.hashPassword(dto.password);

    const input = {
      id: generateUuidV7(),
      username: dto.username,
      fullName: dto.fullName,
      passwordHash,
      isActive: true,
    };
    if (!actor) return this.usersRepository.create(input);

    return this.write(actor, async (tx) => {
      const user = await this.usersRepository.create(input, tx);
      await this.auditService.recordChange(
        actor,
        AuditAction.USER_CREATED,
        AuditEntityType.USER,
        user.id,
        tx,
        {
          after: {
            username: user.username,
            fullName: user.fullName,
            isActive: user.isActive,
          },
        },
      );
      return user;
    });
  }

  update(id: string, dto: UpdateUserDto, actor: AuthenticatedUserModel) {
    assertChanges(dto);
    return this.write(actor, async (tx) => {
      const before = await this.findById(id, tx);
      const after = await this.usersRepository.update(id, dto, tx);
      await this.auditService.recordChange(
        actor,
        AuditAction.USER_UPDATED,
        AuditEntityType.USER,
        id,
        tx,
        {
          before: { username: before.username, fullName: before.fullName },
          after: { username: after.username, fullName: after.fullName },
        },
      );
      return after;
    });
  }

  changeStatus(
    id: string,
    { isActive }: ChangeUserStatusDto,
    actor: AuthenticatedUserModel,
  ) {
    return this.write(actor, async (tx) => {
      const before = await this.findById(id, tx);
      if (before.isActive === isActive) return before;
      if (
        !isActive &&
        !(await this.usersRepository.hasOtherActiveUser(id, tx))
      ) {
        throw new ConflictException('Debe quedar al menos un usuario activo');
      }
      const after = await this.usersRepository.update(id, { isActive }, tx);
      const revokedSessionsCount = isActive
        ? 0
        : await this.usersRepository.revokeSessions(
            id,
            actor.userId,
            'USER_DEACTIVATED',
            tx,
          );
      const action = isActive
        ? AuditAction.USER_ACTIVATED
        : AuditAction.USER_DEACTIVATED;
      await this.auditService.recordChange(
        actor,
        action,
        AuditEntityType.USER,
        id,
        tx,
        {
          before: { isActive: before.isActive },
          after: { isActive, revokedSessionsCount },
        },
      );
      return after;
    });
  }

  async changePassword(
    id: string,
    { password }: ChangeUserPasswordDto,
    actor: AuthenticatedUserModel,
  ) {
    const passwordHash = await this.cryptoService.hashPassword(password);
    return this.write(actor, async (tx) => {
      await this.findById(id, tx);
      const after = await this.usersRepository.update(id, { passwordHash }, tx);
      const revokedSessionsCount = await this.usersRepository.revokeSessions(
        id,
        actor.userId,
        'PASSWORD_CHANGED',
        tx,
      );
      await this.auditService.recordChange(
        actor,
        AuditAction.PASSWORD_CHANGED,
        AuditEntityType.USER,
        id,
        tx,
        {
          after: { revokedSessionsCount },
        },
      );
      return after;
    });
  }

  private write<T>(
    actor: AuthenticatedUserModel,
    work: (tx: DatabaseExecutor) => Promise<T>,
  ): Promise<T> {
    return this.databaseService.db.transaction(async (tx) => {
      const current = await this.usersRepository.findById(actor.userId, tx);
      if (!current?.isActive) throw new UnauthorizedException('No autenticado');
      return work(tx);
    });
  }
}
