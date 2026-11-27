import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { ObserverAssignmentsModule } from '../observer-assignments/observer-assignments.module';
import { OperationsModule } from '../operations/operations.module';
import { AttentionReportsController } from './attention-reports.controller';
import { AttentionReportsService } from './attention-reports.service';
import { AttentionReportsRepository } from './repositories/attention-reports.repository';
import { DrizzleAttentionReportsRepository } from './repositories/drizzle-attention-reports.repository';

@Module({
  imports: [AuditModule, ObserverAssignmentsModule, OperationsModule],
  controllers: [AttentionReportsController],
  providers: [
    AttentionReportsService,
    {
      provide: AttentionReportsRepository,
      useClass: DrizzleAttentionReportsRepository,
    },
  ],
})
export class AttentionReportsModule {}
