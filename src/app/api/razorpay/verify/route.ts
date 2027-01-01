import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { sendNewOrderEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keySecret) {
      return NextResponse.json(
        { error: "Razorpay secret is not configured on the server." },
        { status: 500 }
      );
    }

    const body = (await req.json()) as {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
      orderId?: string;
    };

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ error: "Missing payment verification fields." }, { status: 400 });
    }

    const expected = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expectedBuf = Buffer.from(expected, "utf8");
    const actualBuf = Buffer.from(razorpay_signature, "utf8");

    const verified =
      expectedBuf.length === actualBuf.length &&
      crypto.timingSafeEqual(expectedBuf, actualBuf);

    if (!verified) {
      return NextResponse.json({ verified: false, error: "Invalid payment signature." }, { status: 400 });
    }

    // Update order payment_status securely via service_role if configured
    const admin = getSupabaseAdmin();
    if (admin && (orderId || razorpay_order_id)) {
      const query = orderId
        ? admin.from("orders").select("*").eq("id", orderId)
        : admin.from("orders").select("*").eq("razorpay_order_id", razorpay_order_id);

      const { data: existingOrder } = await query.maybeSingle();

      if (existingOrder) {
        await admin
          .from("orders")
          .update({
            payment_status: "paid",
            status: existingOrder.status === "Pending" ? "Confirmed" : existingOrder.status,
            razorpay_order_id,
            razorpay_payment_id,
            updated_at: new Date().toISOString(),
          })
          .eq("id", existingOrder.id);

        if (existingOrder.email_sent_new_order !== true) {
          const emailResults = await sendNewOrderEmail({
            orderId: existingOrder.id,
            customerName: existingOrder.customer_name,
            customerEmail: existingOrder.customer_email,
            total: Number(existingOrder.total),
            paymentMethod: existingOrder.payment_method,
            paymentStatus: "paid",
          });
          if (emailResults.some((r) => r.ok)) {
            await admin
              .from("orders")
              .update({ email_sent_new_order: true })
              .eq("id", existingOrder.id);
          }
        }
      }
    }

    return NextResponse.json({
      verified: true,
      razorpay_order_id,
      razorpay_payment_id,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Payment verification error.";
    return NextResponse.json({ verified: false, error: message }, { status: 500 });
  }
}
