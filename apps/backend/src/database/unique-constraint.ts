export function isUniqueConstraint(error: unknown): boolean {
  for (let cause = error; cause instanceof Error; cause = cause.cause) {
    if ('code' in cause && cause.code === 'SQLITE_CONSTRAINT_UNIQUE')
      return true;
    if (cause.message.includes('UNIQUE constraint failed:')) return true;
  }
  return false;
}
