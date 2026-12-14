import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

type DrizzleClient = ReturnType<typeof drizzle>;

const globalForDb = globalThis as typeof globalThis & {
  __blackDiamondsPool?: Pool;
  __blackDiamondsDb?: DrizzleClient;
};

/**
 * Creates (once) and returns the Postgres pool.
 * Throws a helpful error only when a query actually runs without DATABASE_URL —
 * so `next build` never fails just because the env var is missing.
 */
function getPool(): Pool {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL is not set. Add it in Vercel → Project → Settings → Environment Variables (or to your local .env).",
    );
  }
  if (!globalForDb.__blackDiamondsPool) {
    globalForDb.__blackDiamondsPool = new Pool({
      connectionString: databaseUrl,
      // Neon / Supabase / most hosted Postgres require TLS.
      ssl: /localhost|127\.0\.0\.1/.test(databaseUrl)
        ? undefined
        : { rejectUnauthorized: false },
      max: 5,
    });
  }
  return globalForDb.__blackDiamondsPool;
}

function getDb(): DrizzleClient {
  if (!globalForDb.__blackDiamondsDb) {
    globalForDb.__blackDiamondsDb = drizzle(getPool());
  }
  return globalForDb.__blackDiamondsDb;
}

/**
 * Lazy proxy around the Drizzle client: importing this module is free,
 * the connection is only created on the first real query.
 */
export const db = new Proxy({} as DrizzleClient, {
  get(_target, prop) {
    const instance = getDb();
    const value = Reflect.get(instance as object, prop);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

export function hasDatabase() {
  return Boolean(process.env.DATABASE_URL);
}
