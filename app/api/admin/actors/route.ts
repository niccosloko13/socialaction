import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const result = await db.query("SELECT * FROM actors ORDER BY created_at DESC");
  return NextResponse.json({ actors: result.rows });
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const body = await request.json();
  const stageName = String(body.stage_name ?? "").trim().slice(0,100);
  if (stageName.length < 2) return NextResponse.json({ error: "Informe o nome artístico" }, { status: 400 });
  const result = await db.query(
    `INSERT INTO actors (stage_name,full_name,email,phone,bio,voice_profile,styles,status,base_fee_cents,availability_notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
    [stageName,body.full_name || null,body.email || null,body.phone || null,String(body.bio ?? "").slice(0,1200),
      String(body.voice_profile ?? "").slice(0,250),Array.isArray(body.styles)?body.styles:[],
      ["pending","active","inactive"].includes(body.status)?body.status:"pending",
      Math.max(0,Number(body.base_fee_cents)||0),String(body.availability_notes ?? "").slice(0,1000)]
  );
  return NextResponse.json({ actor: result.rows[0] }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const body = await request.json();
  if (!body.id || !["pending","active","inactive"].includes(body.status)) return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  const result = await db.query("UPDATE actors SET status=$2,updated_at=now() WHERE id=$1 RETURNING id,status", [body.id,body.status]);
  if (!result.rowCount) return NextResponse.json({ error: "Ator não encontrado" }, { status: 404 });
  return NextResponse.json({ ok: true, actor: result.rows[0] });
}
