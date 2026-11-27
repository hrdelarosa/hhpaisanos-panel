import { registerAs } from '@nestjs/config';

export const DATABASE_CONFIG_KEY = 'database';

export default registerAs(DATABASE_CONFIG_KEY, () => {
  const url = process.env.DATABASE_URL?.trim();
  const authToken = process.env.DATABASE_AUTH_TOKEN?.trim() || undefined;
  const connectionLimit = parseInt(
    process.env.DATABASE_CONNECTION_LIMIT?.trim() || '10',
    10,
  );

  if (!url) throw new Error('DATABASE_URL is required');

  if (!url.startsWith('file:') && !authToken) {
    throw new Error('DATABASE_AUTH_TOKEN is required for remote databases');
  }

  return {
    url,
    authToken,
    connectionLimit,
  };
});
