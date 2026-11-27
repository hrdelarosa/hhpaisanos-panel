import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { AttentionModulesController } from './attention-modules.controller';
import { AttentionModulesService } from './attention-modules.service';
import { DrizzleAttentionModulesRepository } from './repositories/drizzle-attention-modules.repository';
import { AttentionModulesRepository } from './repositories/attention-modules.repository';

@Module({
  imports: [AuditModule],
  controllers: [AttentionModulesController],
  providers: [
    AttentionModulesService,
    {
      provide: AttentionModulesRepository,
      useClass: DrizzleAttentionModulesRepository,
    },
  ],
  exports: [AttentionModulesService],
})
export class AttentionModulesModule {}
