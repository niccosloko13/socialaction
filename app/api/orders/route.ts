import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const clean = (value: unknown, max = 500) => String(value ?? "").trim().slice(0, max);

export async function POST(request: NextRequest) {
  const client = await db.connect();
  try {
    const body = await request.json();
    if (body.website) return NextResponse.json({ error: "Solicitação inválida" }, { status: 400 });

    const experienceSlug = clean(body.experienceSlug, 100);
    const purchaserName = clean(body.purchaserName, 120);
    const purchaserEmail = clean(body.purchaserEmail, 180).toLowerCase();
    const purchaserPhone = clean(body.purchaserPhone, 30);
    const orderType = body.orderType === "gift" ? "gift" : "personal";
    const recipientName = clean(body.recipientName, 120);
    const recipientPhone = clean(body.recipientPhone, 30);
    const notes = clean(body.notes, 1500);
    const preferredAt = body.preferredAt ? new Date(body.preferredAt) : null;

    if (!experienceSlug || purchaserName.length < 2 || purchaserPhone.replace(/\D/g, "").length < 10) {
      return NextResponse.json({ error: "Preencha nome e telefone válidos." }, { status: 400 });
    }
    if (orderType === "gift" && (recipientName.length < 2 || recipientPhone.replace(/\D/g, "").length < 10)) {
      return NextResponse.json({ error: "Para presentear, informe o nome e o telefone do presenteado." }, { status: 400 });
    }
    if (!body.acceptedTerms) return NextResponse.json({ error: "Confirme que leu as condições da experiência." }, { status: 400 });
    if (preferredAt && Number.isNaN(preferredAt.getTime())) return NextResponse.json({ error: "Data preferida inválida." }, { status: 400 });

    await client.query("BEGIN");
    const experience = await client.query(
      "SELECT id,base_price_cents FROM experiences WHERE slug=$1 AND is_active=true LIMIT 1",
      [experienceSlug]
    );
    if (!experience.rowCount) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Experiência não encontrada." }, { status: 404 });
    }

    const customer = await client.query(
      "INSERT INTO customers (full_name,email,phone) VALUES ($1,$2,$3) RETURNING id",
      [purchaserName, purchaserEmail || null, purchaserPhone]
    );
    const personalConsent = orderType === "personal";
    const order = await client.query(
      `INSERT INTO orders
      (customer_id,experience_id,order_type,purchaser_name,purchaser_email,purchaser_phone,recipient_name,recipient_phone,total_cents,status,payment_status,requested_at,customer_notes,consent_required,consent_at)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'unpaid',$11,$12,true,$13)
      RETURNING id,order_number,status,total_cents`,
      [
        customer.rows[0].id, experience.rows[0].id, orderType, purchaserName, purchaserEmail || null, purchaserPhone,
        orderType === "gift" ? recipientName : purchaserName,
        orderType === "gift" ? recipientPhone : purchaserPhone,
        experience.rows[0].base_price_cents,
        orderType === "gift" ? "awaiting_consent" : "pending",
        preferredAt,
        notes,
        personalConsent ? new Date() : null
      ]
    );
    const row = order.rows[0];
    await client.query(
      "INSERT INTO order_events (order_id,new_status,note,changed_by) VALUES ($1,$2,$3,'site')",
      [row.id, row.status, "Solicitação recebida pelo site"]
    );
    if (personalConsent) {
      await client.query(
        "INSERT INTO consent_records (order_id,participant_name,consent_type,accepted,accepted_at) VALUES ($1,$2,'experience_participation',true,now())",
        [row.id, purchaserName]
      );
    }
    await client.query("COMMIT");
    return NextResponse.json({
      ok: true,
      orderNumber: row.order_number,
      reference: "SA-" + String(row.order_number).padStart(6, "0"),
      status: row.status,
      amountCents: row.total_cents,
      message: orderType === "gift"
        ? "Solicitação recebida. O presenteado precisará aceitar o convite antes de qualquer ligação."
        : "Solicitação recebida. Nossa equipe vai confirmar a disponibilidade e enviar as instruções de pagamento."
    }, { status: 201 });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    console.error("order request error", error);
    return NextResponse.json({ error: "Não foi possível enviar sua solicitação agora." }, { status: 500 });
  } finally {
    client.release();
  }
}
