import 'dotenv/config';
import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as schema from '../schema';
import { seedAttentionConcepts } from './attention-concepts.seed';

async function main(): Promise<void> {
  const url = process.env.DATABASE_URL?.trim();
  const authToken = process.env.DATABASE_AUTH_TOKEN?.trim() || undefined;

  if (!url) {
    throw new Error('DATABASE_URL is required');
  }

  if (!url.startsWith('file:') && !authToken) {
    throw new Error('DATABASE_AUTH_TOKEN is required');
  }

  const client = createClient({
    url,
    authToken,
  });

  const db = drizzle(client, { schema });

  try {
    console.log('Starting database seeds...');

    await seedAttentionConcepts(db);

    console.log('Attention concepts seeded successfully');

    console.log('Database seeds completed');
  } finally {
    client.close();
  }
}

main().catch((error: unknown) => {
  console.error('Database seed failed:', error);
  process.exitCode = 1;
});
