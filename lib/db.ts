import { drizzle, BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import * as schema from './schema';
import path from 'path';
import { mkdirSync } from 'fs';

const dbPath = path.join(process.cwd(), 'data', 'app.db');

// Ensure directory exists
mkdirSync(path.dirname(dbPath), { recursive: true });

const sqliteDb = new Database(dbPath);
sqliteDb.pragma('journal_mode = WAL');

export const db: BetterSQLite3Database<typeof schema> = drizzle(sqliteDb, { schema });
