import pg from "pg";
import "dotenv/config";

// If the database URL is localhost, disable SSL. If it's Supabase (cloud), enable SSL.
const isLocal = process.env.DATABASE_URL?.includes("localhost");

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isLocal ? false : { rejectUnauthorized: false },
  max: 3,
});