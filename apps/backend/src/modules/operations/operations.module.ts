import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { OperationsController } from './operations.controller';
import { OperationsService } from './operations.service';
import { DrizzleOperationsRepository } from './repositories/drizzle-operations.repository';
import { OperationsRepository } from './repositories/operations.repository';

@Module({
  imports: [AuditModule],
  controllers: [OperationsController],
  providers: [
    OperationsService,
    { provide: OperationsRepository, useClass: DrizzleOperationsRepository },
  ],
  exports: [OperationsService],
})
export class OperationsModule {}
