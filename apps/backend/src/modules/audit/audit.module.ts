import { Module } from '@nestjs/common';
import { AuditService } from './audit.service';
import { AuditRepository } from './repositories/audit.repository';
import { DrizzleAuditRepository } from './repositories/drizzle-audit.repository';

@Module({
  providers: [
    AuditService,
    {
      provide: AuditRepository,
      useClass: DrizzleAuditRepository,
    },
  ],
  exports: [AuditService],
})
export class AuditModule {}
