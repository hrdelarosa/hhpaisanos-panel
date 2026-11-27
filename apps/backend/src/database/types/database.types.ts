import type { LibSQLDatabase } from 'drizzle-orm/libsql';
import type * as schema from '../schema';

export type Database = LibSQLDatabase<typeof schema>;
export type DatabaseTransaction = Parameters<
  Parameters<Database['transaction']>[0]
>[0];
export type DatabaseExecutor = Database | DatabaseTransaction;
