import { text } from 'drizzle-orm/sqlite-core';

export const uuidColumn = (name: string) => text(name);
