import { cookies } from "next/headers";
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";

export const ADMIN_COOKIE = "sa_admin_session";
const SESSION_HOURS = 8;

function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function hashClientIp(ip: string) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("ADMIN_SESSION_SECRET não configurada");
  return createHmac("sha256", secret).update(ip).digest("hex");
}

export function verifyAdminPassword(password: string, encoded = process.env.ADMIN_PASSWORD_HASH) {
  if (!encoded) return false;
  const [scheme, saltText, hashText] = encoded.split("$");
  if (scheme !== "scrypt" || !saltText || !hashText) return false;
  try {
    const salt = Buffer.from(saltText, "base64url");
    const expected = Buffer.from(hashText, "base64url");
    const actual = scryptSync(password, salt, expected.length, { N: 16384, r: 8, p: 1 });
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export function hashAdminPassword(password: string) {
  const salt = randomBytes(16);
  const digest = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return "scrypt$" + salt.toString("base64url") + "$" + digest.toString("base64url");
}

export async function createAdminSession() {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = sha256(token);
  await db.query(
    "INSERT INTO admin_sessions (token_hash, expires_at) VALUES ($1, now() + ($2 || ' hours')::interval)",
    [tokenHash, String(SESSION_HOURS)]
  );
  return token;
}

export async function isAdminAuthenticated() {
  const token = cookies().get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  const result = await db.query(
    "SELECT id FROM admin_sessions WHERE token_hash = $1 AND expires_at > now() LIMIT 1",
    [sha256(token)]
  );
  return result.rowCount === 1;
}

export async function revokeAdminSession(token?: string) {
  if (!token) return;
  await db.query("DELETE FROM admin_sessions WHERE token_hash = $1", [sha256(token)]);
}
