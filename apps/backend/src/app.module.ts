import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import authConfig from './config/auth.config';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { AttentionConceptsModule } from './modules/attention-concepts/attention-concepts.module';
import { AttentionModulesModule } from './modules/attention-modules/attention-modules.module';
import { AttentionReportsModule } from './modules/attention-reports/attention-reports.module';
import { ObserverAssignmentsModule } from './modules/observer-assignments/observer-assignments.module';
import { ObserversModule } from './modules/observers/observers.module';
import { OperationsModule } from './modules/operations/operations.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      load: [authConfig],
    }),
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 60_000,
        limit: 10,
      },
    ]),
    DatabaseModule,
    HealthModule,
    AuthModule,
    OperationsModule,
    AttentionModulesModule,
    ObserversModule,
    ObserverAssignmentsModule,
    AttentionConceptsModule,
    AttentionReportsModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
