import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const [stats, recent, upcoming] = await Promise.all([
    db.query(`SELECT
      count(*)::int AS total_orders,
      count(*) FILTER (WHERE status IN ('pending','awaiting_consent','in_production'))::int AS open_orders,
      count(*) FILTER (WHERE status = 'scheduled')::int AS scheduled_orders,
      count(*) FILTER (WHERE status = 'completed')::int AS completed_orders,
      coalesce(sum(total_cents) FILTER (WHERE payment_status = 'paid'),0)::int AS revenue_cents
      FROM orders`),
    db.query(`SELECT o.id,o.order_number,o.purchaser_name,o.recipient_name,o.status,o.payment_status,o.total_cents,o.created_at,e.title AS experience_title
      FROM orders o LEFT JOIN experiences e ON e.id=o.experience_id
      ORDER BY o.created_at DESC LIMIT 8`),
    db.query(`SELECT c.id,c.scheduled_at,c.status,o.order_number,o.recipient_name,o.purchaser_name,e.title AS experience_title,a.stage_name
      FROM calls c JOIN orders o ON o.id=c.order_id
      LEFT JOIN experiences e ON e.id=o.experience_id LEFT JOIN actors a ON a.id=c.actor_id
      WHERE c.scheduled_at >= now() AND c.status NOT IN ('completed','cancelled')
      ORDER BY c.scheduled_at ASC LIMIT 8`)
  ]);
  return NextResponse.json({ stats: stats.rows[0], recent: recent.rows, upcoming: upcoming.rows });
}
