import {
  Inject,
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/libsql';
import { createClient, type Client } from '@libsql/client';
import databaseConfig from '../config/database.config';
import type { Database } from './database.types';
import * as schema from './schema';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private readonly client: Client;
  readonly db: Database;

  constructor(
    @Inject(databaseConfig.KEY)
    config: ConfigType<typeof databaseConfig>,
  ) {
    this.client = createClient({
      url: config.url,
      authToken: config.authToken,
    });

    this.db = drizzle(this.client, {
      schema,
    });
  }

  async onModuleInit(): Promise<void> {
    try {
      await this.db.run(sql`SELECT 1`);

      this.logger.log('Database connection established');
    } catch (error) {
      this.logger.error('Failed to connect to database');

      this.client.close();

      throw error;
    }
  }

  onModuleDestroy(): void {
    this.client.close();

    this.logger.log('Database connection closed');
  }
}
