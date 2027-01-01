import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { generateOrderId } from "@/lib/format";
import { sendNewOrderEmail } from "@/lib/email";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: Request) {
  try {
    const admin = getSupabaseAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "SUPABASE_SERVICE_ROLE_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    const body = (await req.json()) as {
      orderId?: string;
      userId?: string | null;
      customer?: {
        fullName?: string;
        email?: string;
        phone?: string;
        addressLine1?: string;
        street?: string;
        city?: string;
        state?: string;
        pinCode?: string;
      };
      paymentMethod?: string;
      razorpayOrderId?: string | null;
      notes?: string;
      items?: { productId: string; variant?: string; quantity: number }[];
    };

    if (!body.customer || !body.items || body.items.length === 0) {
      return NextResponse.json({ error: "Missing customer or order items." }, { status: 400 });
    }

    const orderId = body.orderId || generateOrderId();
    const userId = body.userId && UUID_RE.test(body.userId) ? body.userId : null;

    const rpcItems = body.items.map((i) => ({
      product_id: i.productId,
      variant: i.variant || "Standard",
      quantity: i.quantity,
    }));

    const { data, error } = await admin.rpc("create_order_atomic", {
      p_order_id: orderId,
      p_user_id: userId,
      p_customer_name: body.customer.fullName || "",
      p_customer_email: body.customer.email || "",
      p_customer_phone: body.customer.phone || "",
      p_address_line1: body.customer.addressLine1 || "",
      p_street: body.customer.street || "",
      p_city: body.customer.city || "",
      p_state: body.customer.state || "",
      p_pin_code: body.customer.pinCode || "",
      p_payment_method: body.paymentMethod || "Cash on Delivery",
      p_razorpay_order_id: body.razorpayOrderId || null,
      p_notes: body.notes || "",
      p_items: rpcItems,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }

    // Send initial confirmation email only once if not already sent
    if (
      body.paymentMethod?.toLowerCase().includes("cash on delivery") &&
      body.customer.email
    ) {
      const emailResults = await sendNewOrderEmail({
        orderId,
        customerName: body.customer.fullName || "Customer",
        customerEmail: body.customer.email,
        total: Number((data as { total?: number })?.total || 0),
        paymentMethod: body.paymentMethod,
        paymentStatus: "pending",
      });
      if (emailResults.some((r) => r.ok)) {
        await admin
          .from("orders")
          .update({ email_sent_new_order: true })
          .eq("id", orderId);
      }
    }

    return NextResponse.json({ ok: true, order: data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
