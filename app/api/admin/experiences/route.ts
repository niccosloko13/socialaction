import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const result = await db.query("SELECT * FROM experiences ORDER BY sort_order");
  return NextResponse.json({ experiences: result.rows });
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const body = await request.json();
  const price = Number(body.base_price_cents);
  if (!body.id || !Number.isInteger(price) || price < 1990) {
    return NextResponse.json({ error: "O preço mínimo configurável é R$ 19,90." }, { status: 400 });
  }
  const result = await db.query(
    "UPDATE experiences SET base_price_cents=$2,is_active=$3,updated_at=now() WHERE id=$1 RETURNING id,slug,title,base_price_cents,is_active",
    [body.id,price,body.is_active !== false]
  );
  if (!result.rowCount) return NextResponse.json({ error: "Experiência não encontrada" }, { status: 404 });
  return NextResponse.json({ ok: true, experience: result.rows[0] });
}
