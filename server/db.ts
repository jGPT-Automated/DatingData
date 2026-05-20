import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from "@shared/schema";

// Prefer Replit's built-in DATABASE_URL; fall back to Supabase if set
const connectionString = process.env.DATABASE_URL || process.env.SUPABASE_DATABASE_URL;

if (!connectionString) {
  throw new Error("No database connection string found. DATABASE_URL must be set.");
}

const isSupabase = connectionString.includes('supabase.co');

export const sql = postgres(connectionString, {
  max: 10,
  idle_timeout: 20,
  connect_timeout: 30,
  ssl: isSupabase ? 'require' : false,
});

export const db = drizzle(sql, { schema });
