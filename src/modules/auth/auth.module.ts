import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { CryptoModule } from '../../common/crypto/crypto.module';
import { SessionAuthGuard } from '../../common/guards/session-auth.guard';
import { AuditModule } from '../audit/audit.module';
import { UsersModule } from '../users/users.module';
import { SessionsModule } from '../sessions/sessions.module';
import { AuthRepository } from './repositories/auth.repository';
import { DrizzleAuthRepository } from './repositories/drizzle-auth.repository';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [CryptoModule, AuditModule, UsersModule, SessionsModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    {
      provide: AuthRepository,
      useClass: DrizzleAuthRepository,
    },
    {
      provide: APP_GUARD,
      useClass: SessionAuthGuard,
    },
  ],
})
export class AuthModule {}
