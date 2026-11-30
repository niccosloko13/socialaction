import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const result = await db.query(`SELECT o.id,o.order_number,o.order_type,o.purchaser_name,o.purchaser_email,o.purchaser_phone,
    o.recipient_name,o.recipient_phone,o.total_cents,o.status,o.payment_status,o.requested_at,o.scheduled_at,
    o.consent_at,o.customer_notes,o.internal_notes,o.created_at,e.title AS experience_title,e.slug AS experience_slug
    FROM orders o LEFT JOIN experiences e ON e.id=o.experience_id ORDER BY o.created_at DESC LIMIT 200`);
  return NextResponse.json({ orders: result.rows });
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const body = await request.json();
  const id = String(body.id ?? "");
  const validStatuses = ["pending","paid","awaiting_consent","in_production","scheduled","in_progress","completed","reschedule_requested","cancelled","refunded"];
  const validPayments = ["unpaid","pending","paid","failed","refunded"];
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const found = await client.query("SELECT * FROM orders WHERE id=$1 FOR UPDATE", [id]);
    if (!found.rowCount) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Pedido não encontrado" }, { status: 404 });
    }
    const current = found.rows[0];
    const nextStatus = body.status && validStatuses.includes(body.status) ? body.status : current.status;
    const nextPayment = body.payment_status && validPayments.includes(body.payment_status) ? body.payment_status : current.payment_status;
    const consentConfirmed = body.consent_confirmed === true;
    const consentAt = consentConfirmed && !current.consent_at ? new Date() : current.consent_at;

    if (["scheduled","in_progress","completed"].includes(nextStatus) && !consentAt) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Registre o consentimento do participante antes de avançar este pedido." }, { status: 409 });
    }

    await client.query(
      `UPDATE orders SET status=$2,payment_status=$3,consent_at=$4,
       internal_notes=CASE WHEN $5::text IS NULL THEN internal_notes ELSE $5 END,updated_at=now()
       WHERE id=$1`,
      [id,nextStatus,nextPayment,consentAt,body.internal_notes === undefined ? null : String(body.internal_notes).slice(0,3000)]
    );

    if (consentConfirmed && !current.consent_at) {
      await client.query(
        "INSERT INTO consent_records (order_id,participant_name,consent_type,accepted,accepted_at) VALUES ($1,$2,'experience_participation',true,now())",
        [id,current.recipient_name || current.purchaser_name]
      );
    }
    if (nextPayment === "paid" && current.payment_status !== "paid") {
      await client.query(
        `INSERT INTO payments (order_id,provider,provider_reference,amount_cents,status,paid_at)
         VALUES ($1,'manual',$2,$3,'approved',now()) ON CONFLICT (provider_reference) DO NOTHING`,
        [id,"manual-"+id,current.total_cents]
      );
    }
    if (nextStatus !== current.status) {
      await client.query(
        "INSERT INTO order_events (order_id,previous_status,new_status,note,changed_by) VALUES ($1,$2,$3,$4,'admin')",
        [id,current.status,nextStatus,String(body.note ?? "Atualização pelo painel").slice(0,500)]
      );
    }
    await client.query("COMMIT");
    return NextResponse.json({ ok: true });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    console.error("update order error",error);
    return NextResponse.json({ error: "Não foi possível atualizar o pedido" }, { status: 500 });
  } finally {
    client.release();
  }
}
