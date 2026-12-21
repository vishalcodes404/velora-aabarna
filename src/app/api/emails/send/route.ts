import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { sendContactEnquiryEmail, sendOrderStatusEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as
      | {
          type: "new_enquiry";
          name: string;
          email: string;
          phone?: string;
          message: string;
        }
      | {
          type: "order_status";
          orderId: string;
          status: "Shipped" | "Delivered";
        };

    if (body.type === "new_enquiry") {
      const res = await sendContactEnquiryEmail({
        name: body.name,
        email: body.email,
        phone: body.phone,
        message: body.message,
      });
      return NextResponse.json(res, { status: res.ok ? 200 : 200 });
    }

    if (body.type === "order_status") {
      const admin = getSupabaseAdmin();
      if (!admin) {
        return NextResponse.json({ ok: false, error: "SUPABASE_SERVICE_ROLE_KEY not configured." });
      }

      const { data: order } = await admin
        .from("orders")
        .select("*")
        .eq("id", body.orderId)
        .maybeSingle();

      if (!order) {
        return NextResponse.json({ ok: false, error: "Order not found." }, { status: 404 });
      }

      const flagCol =
        body.status === "Shipped" ? "email_sent_shipped" : "email_sent_delivered";

      if (order[flagCol]) {
        return NextResponse.json({ ok: true, duplicate: true });
      }

      const res = await sendOrderStatusEmail({
        orderId: order.id,
        customerName: order.customer_name,
        customerEmail: order.customer_email,
        status: body.status,
      });

      if (res.ok) {
        await admin.from("orders").update({ [flagCol]: true }).eq("id", order.id);
      }

      return NextResponse.json(res);
    }

    return NextResponse.json({ error: "Unsupported email type." }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Email route error.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
