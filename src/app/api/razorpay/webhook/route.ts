import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { sendNewOrderEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
    if (!webhookSecret) {
      return NextResponse.json(
        { error: "RAZORPAY_WEBHOOK_SECRET is not configured." },
        { status: 500 }
      );
    }

    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature") || "";

    if (!signature) {
      return NextResponse.json({ error: "Missing x-razorpay-signature header." }, { status: 400 });
    }

    const expectedSig = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    const expectedBuf = Buffer.from(expectedSig, "utf8");
    const actualBuf = Buffer.from(signature, "utf8");

    if (
      expectedBuf.length !== actualBuf.length ||
      !crypto.timingSafeEqual(expectedBuf, actualBuf)
    ) {
      return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
    }

    const event = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: { entity?: { id?: string; order_id?: string; status?: string } };
        order?: { entity?: { id?: string } };
        refund?: { entity?: { id?: string; payment_id?: string } };
      };
    };

    const eventType = event.event || "unknown";
    const eventId =
      req.headers.get("x-razorpay-event-id") ||
      `${eventType}:${event.payload?.payment?.entity?.id || event.payload?.refund?.entity?.id || crypto.createHash("sha256").update(rawBody).digest("hex").slice(0, 16)}`;

    const admin = getSupabaseAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "SUPABASE_SERVICE_ROLE_KEY is required for webhook processing." },
        { status: 500 }
      );
    }

    // Idempotency guard: prevent duplicate webhook processing
    const { data: existingEvent } = await admin
      .from("webhook_events")
      .select("event_id")
      .eq("event_id", eventId)
      .maybeSingle();

    if (existingEvent) {
      return NextResponse.json({ ok: true, duplicate: true, eventId });
    }

    await admin.from("webhook_events").insert({
      event_id: eventId,
      event_type: eventType,
      payload: event,
    });

    const paymentEntity = event.payload?.payment?.entity;
    const razorpayOrderId = paymentEntity?.order_id || event.payload?.order?.entity?.id;
    const razorpayPaymentId = paymentEntity?.id || event.payload?.refund?.entity?.payment_id;

    if (eventType === "payment.captured" || eventType === "order.paid") {
      if (razorpayOrderId) {
        const { data: order } = await admin
          .from("orders")
          .select("*")
          .eq("razorpay_order_id", razorpayOrderId)
          .maybeSingle();

        if (order) {
          await admin
            .from("orders")
            .update({
              payment_status: "paid",
              status: order.status === "Pending" ? "Confirmed" : order.status,
              razorpay_payment_id: razorpayPaymentId || order.razorpay_payment_id,
              updated_at: new Date().toISOString(),
            })
            .eq("id", order.id);

          if (order.email_sent_new_order !== true) {
            const emailResults = await sendNewOrderEmail({
              orderId: order.id,
              customerName: order.customer_name,
              customerEmail: order.customer_email,
              total: Number(order.total),
              paymentMethod: order.payment_method,
              paymentStatus: "paid",
            });
            if (emailResults.some((r) => r.ok)) {
              await admin
                .from("orders")
                .update({ email_sent_new_order: true })
                .eq("id", order.id);
            }
          }
        }
      }
    } else if (eventType === "payment.failed") {
      if (razorpayOrderId) {
        await admin
          .from("orders")
          .update({
            payment_status: "failed",
            razorpay_payment_id: razorpayPaymentId || null,
            updated_at: new Date().toISOString(),
          })
          .eq("razorpay_order_id", razorpayOrderId);
      }
    } else if (eventType === "refund.processed") {
      if (razorpayPaymentId) {
        await admin
          .from("orders")
          .update({
            payment_status: "refunded",
            updated_at: new Date().toISOString(),
          })
          .eq("razorpay_payment_id", razorpayPaymentId);
      }
    }

    return NextResponse.json({ ok: true, eventType, eventId });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Webhook processing failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
