import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { AttentionConceptsController } from './attention-concepts.controller';
import { AttentionConceptsService } from './attention-concepts.service';
import { DrizzleAttentionConceptsRepository } from './repositories/drizzle-attention-concepts.repository';
import { AttentionConceptsRepository } from './repositories/attention-concepts.repository';

@Module({
  imports: [AuditModule],
  controllers: [AttentionConceptsController],
  providers: [
    AttentionConceptsService,
    {
      provide: AttentionConceptsRepository,
      useClass: DrizzleAttentionConceptsRepository,
    },
  ],
})
export class AttentionConceptsModule {}
