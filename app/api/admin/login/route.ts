import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, createAdminSession, hashClientIp, verifyAdminPassword } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (body.website) return NextResponse.json({ error: "Não foi possível autenticar" }, { status: 400 });

    const username = String(body.username ?? "").slice(0, 80);
    const password = String(body.password ?? "");
    const expectedUsername = process.env.ADMIN_USERNAME ?? "admin";
    const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const ipHash = hashClientIp(forwarded);

    const attempts = await db.query(
      "SELECT count(*)::int AS total FROM admin_login_attempts WHERE ip_hash = $1 AND success = false AND attempted_at > now() - interval '15 minutes'",
      [ipHash]
    );
    if ((attempts.rows[0]?.total ?? 0) >= 8) {
      return NextResponse.json({ error: "Muitas tentativas. Aguarde 15 minutos." }, { status: 429 });
    }

    const stored = await db.query("SELECT password_hash FROM admin_credentials WHERE username=$1 LIMIT 1", [expectedUsername]);
    const passwordHash = stored.rows[0]?.password_hash ?? process.env.ADMIN_PASSWORD_HASH;
    const valid = username === expectedUsername && verifyAdminPassword(password, passwordHash);
    await db.query("INSERT INTO admin_login_attempts (ip_hash, success) VALUES ($1, $2)", [ipHash, valid]);
    if (!valid) {
      return NextResponse.json({ error: "Usuário ou senha incorretos" }, { status: 401 });
    }

    if (!stored.rowCount && passwordHash) {
      await db.query("INSERT INTO admin_credentials (username,password_hash) VALUES ($1,$2) ON CONFLICT (username) DO NOTHING", [expectedUsername,passwordHash]);
    }
    const token = await createAdminSession();
    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 8
    });
    return response;
  } catch (error) {
    console.error("admin login error", error);
    return NextResponse.json({ error: "Falha ao autenticar. Verifique a configuração do servidor." }, { status: 500 });
  }
}
