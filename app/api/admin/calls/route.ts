import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const result = await db.query(`SELECT c.*,o.order_number,o.purchaser_name,o.recipient_name,e.title AS experience_title,a.stage_name
    FROM calls c JOIN orders o ON o.id=c.order_id
    LEFT JOIN experiences e ON e.id=o.experience_id LEFT JOIN actors a ON a.id=c.actor_id
    ORDER BY c.scheduled_at DESC NULLS LAST LIMIT 200`);
  const actors = await db.query("SELECT id,stage_name FROM actors WHERE status='active' ORDER BY stage_name");
  const orders = await db.query("SELECT id,order_number,purchaser_name,recipient_name FROM orders WHERE payment_status='paid' AND consent_at IS NOT NULL AND status NOT IN ('completed','cancelled','refunded') ORDER BY created_at DESC LIMIT 100");
  return NextResponse.json({ calls: result.rows, actors: actors.rows, orders: orders.rows });
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const body = await request.json();
  const orderId = String(body.order_id ?? "");
  const actorId = String(body.actor_id ?? "");
  const scheduledAt = new Date(body.scheduled_at);
  if (!orderId || !actorId || Number.isNaN(scheduledAt.getTime())) return NextResponse.json({ error: "Informe pedido, ator e horário válidos." }, { status: 400 });

  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const order = await client.query("SELECT * FROM orders WHERE id=$1 FOR UPDATE", [orderId]);
    if (!order.rowCount) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Pedido não encontrado" }, { status: 404 });
    }
    if (!order.rows[0].consent_at || order.rows[0].payment_status !== "paid") {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "O pedido precisa estar pago e com consentimento confirmado antes do agendamento." }, { status: 409 });
    }
    const actor = await client.query("SELECT id FROM actors WHERE id=$1 AND status='active' FOR UPDATE", [actorId]);
    if (!actor.rowCount) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Selecione um ator ativo." }, { status: 400 });
    }
    const conflict = await client.query(
      `SELECT id FROM calls WHERE actor_id=$1 AND status IN ('scheduled','confirmed','in_progress')
       AND scheduled_at BETWEEN $2::timestamptz - interval '15 minutes' AND $2::timestamptz + interval '15 minutes' LIMIT 1`,
      [actorId,scheduledAt]
    );
    if (conflict.rowCount) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Este ator já possui uma ligação próxima desse horário." }, { status: 409 });
    }
    const call = await client.query(
      "INSERT INTO calls (order_id,actor_id,scheduled_at,status) VALUES ($1,$2,$3,'scheduled') RETURNING id",
      [orderId,actorId,scheduledAt]
    );
    await client.query("UPDATE orders SET status='scheduled',scheduled_at=$2,updated_at=now() WHERE id=$1", [orderId,scheduledAt]);
    await client.query(
      "INSERT INTO order_events (order_id,previous_status,new_status,note,changed_by) VALUES ($1,$2,'scheduled','Ligação agendada pelo painel','admin')",
      [orderId,order.rows[0].status]
    );
    await client.query("COMMIT");
    return NextResponse.json({ ok: true, callId: call.rows[0].id }, { status: 201 });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    console.error("schedule call error",error);
    return NextResponse.json({ error: "Não foi possível agendar a ligação." }, { status: 500 });
  } finally {
    client.release();
  }
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const body = await request.json();
  const allowed = ["pending","scheduled","confirmed","in_progress","completed","not_answered","rescheduled","cancelled","failed"];
  if (!body.id || !allowed.includes(body.status)) return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const found = await client.query("SELECT * FROM calls WHERE id=$1 FOR UPDATE", [body.id]);
    if (!found.rowCount) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Ligação não encontrada" }, { status: 404 });
    }
    const current = found.rows[0];
    const update = await client.query(
      `UPDATE calls SET status=$2,outcome=$3,internal_notes=$4,
       started_at=CASE WHEN $2='in_progress' AND started_at IS NULL THEN now() ELSE started_at END,
       ended_at=CASE WHEN $2='completed' AND ended_at IS NULL THEN now() ELSE ended_at END
       WHERE id=$1 RETURNING order_id`,
      [body.id,body.status,String(body.outcome ?? "").slice(0,500),String(body.internal_notes ?? "").slice(0,1500)]
    );
    if (body.status === "completed") {
      await client.query("UPDATE orders SET status='completed',updated_at=now() WHERE id=$1", [current.order_id]);
      await client.query("INSERT INTO order_events (order_id,previous_status,new_status,note,changed_by) VALUES ($1,'scheduled','completed','Ligação concluída','admin')", [current.order_id]);
    }
    await client.query("COMMIT");
    return NextResponse.json({ ok: true });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    console.error("update call error",error);
    return NextResponse.json({ error: "Não foi possível atualizar a ligação." }, { status: 500 });
  } finally {
    client.release();
  }
}
