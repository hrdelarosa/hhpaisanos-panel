import { Module } from '@nestjs/common';
import { SessionsService } from './sessions.service';
import { SessionsController } from './sessions.controller';
import { AuditModule } from '../audit/audit.module';
import { SessionsRepository } from './repositories/sessions.repository';
import { DrizzleSessionsRepository } from './repositories/drizzle-sessions.repository';

@Module({
  imports: [AuditModule],
  controllers: [SessionsController],
  providers: [
    SessionsService,
    {
      provide: SessionsRepository,
      useClass: DrizzleSessionsRepository,
    },
  ],
  exports: [SessionsService, SessionsRepository],
})
export class SessionsModule {}
