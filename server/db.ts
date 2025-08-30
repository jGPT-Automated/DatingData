import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from "@shared/schema";

// Use Supabase database connection string if available, otherwise fallback
const connectionString = process.env.SUPABASE_DATABASE_URL || process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "Database connection string could not be created. Please check your Supabase or DATABASE_URL configuration.",
  );
}

// Create the postgres client with timeout settings
export const sql = postgres(connectionString, {
  max: 10,
  idle_timeout: 20,
  connect_timeout: 30,
  ssl: 'require'
});

export const db = drizzle(sql, { schema });