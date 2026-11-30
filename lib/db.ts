import { Pool } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var socialActingPool: Pool | undefined;
}

function getPool() {
  if (globalThis.socialActingPool) return globalThis.socialActingPool;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL não configurada");
  const pool = new Pool({ connectionString, max: 3, idleTimeoutMillis: 10000, connectionTimeoutMillis: 10000, statement_timeout: 15000 });
  globalThis.socialActingPool = pool;
  return pool;
}

export const db = new Proxy({} as Pool, {
  get(_target, property) {
    const pool = getPool();
    const value = (pool as unknown as Record<PropertyKey, unknown>)[property];
    return typeof value === "function" ? value.bind(pool) : value;
  }
});
