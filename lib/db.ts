import { Pool } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var socialActingPool: Pool | undefined;
}

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL não configurada");
  }
  return new Pool({
    connectionString,
    max: 3,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 10000,
    statement_timeout: 15000
  });
}

export const db = globalThis.socialActingPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalThis.socialActingPool = db;
}
