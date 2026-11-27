import 'dotenv/config';

import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from '../database.module';
import { UsersModule } from '../../modules/users/users.module';
import { UsersService } from '../../modules/users/users.service';
import { seedInitialUser } from './initial-user.seed';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
    }),

    DatabaseModule,
    UsersModule,
  ],
})
class ProvisionUserModule {}

async function main(): Promise<void> {
  const app = await NestFactory.createApplicationContext(ProvisionUserModule, {
    logger: ['error', 'warn'],
    abortOnError: false,
  });

  try {
    const usersService = app.get(UsersService);

    await seedInitialUser(usersService);
  } finally {
    await app.close();
  }
}

main().catch((err) => {
  console.error('Initial user provisioning failed', err);
  process.exitCode = 1;
});
