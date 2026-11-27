import { Module } from '@nestjs/common';
import { AttentionModulesModule } from '../attention-modules/attention-modules.module';
import { AuditModule } from '../audit/audit.module';
import { ObserversModule } from '../observers/observers.module';
import { OperationsModule } from '../operations/operations.module';
import { ObserverAssignmentsController } from './observer-assignments.controller';
import { ObserverAssignmentsService } from './observer-assignments.service';
import { DrizzleObserverAssignmentsRepository } from './repositories/drizzle-observer-assignments.repository';
import { ObserverAssignmentsRepository } from './repositories/observer-assignments.repository';

@Module({
  imports: [
    AuditModule,
    AttentionModulesModule,
    ObserversModule,
    OperationsModule,
  ],
  controllers: [ObserverAssignmentsController],
  providers: [
    ObserverAssignmentsService,
    {
      provide: ObserverAssignmentsRepository,
      useClass: DrizzleObserverAssignmentsRepository,
    },
  ],
  exports: [ObserverAssignmentsService],
})
export class ObserverAssignmentsModule {}
