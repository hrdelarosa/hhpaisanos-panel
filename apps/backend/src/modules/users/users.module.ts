import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { CryptoModule } from '../../common/crypto/crypto.module';
import { UsersRepository } from './repositories/users.repository';
import { AuditModule } from '../audit/audit.module';
import { UsersController } from './users.controller';
import { DrizzleUsersRepository } from './repositories/drizzle-users.repository';

@Module({
  imports: [CryptoModule, AuditModule],
  controllers: [UsersController],
  providers: [
    UsersService,
    {
      provide: UsersRepository,
      useClass: DrizzleUsersRepository,
    },
  ],
  exports: [UsersService, UsersRepository],
})
export class UsersModule {}
