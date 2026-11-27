import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { ObserversController } from './observers.controller';
import { ObserversService } from './observers.service';
import { DrizzleObserversRepository } from './repositories/drizzle-observers.repository';
import { ObserversRepository } from './repositories/observers.repository';

@Module({
  imports: [AuditModule],
  controllers: [ObserversController],
  providers: [
    ObserversService,
    { provide: ObserversRepository, useClass: DrizzleObserversRepository },
  ],
  exports: [ObserversService],
})
export class ObserversModule {}
