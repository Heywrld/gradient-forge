import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

type Db = ReturnType<typeof createDb>;

function createDb() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set in environment variables');
  const sql = neon(url);
  return drizzle(sql, { schema });
}

// Lazy singleton — not created at import/build time, only at first query
let _db: Db | null = null;

export function getDb(): Db {
  if (!_db) _db = createDb();
  return _db;
}

// Convenience re-export so routes can do `const db = getDb()` inline
export * from './schema';
