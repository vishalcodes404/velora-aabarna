import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import {
  sendContactEnquiryEmail,
  sendOrderStatusEmail,
  type NotifiableOrderStatus,
} from "@/lib/email";
import { dispatchNewOrderEmailsAtomic } from "@/lib/orderEmails";

const STATUS_EMAIL_FLAGS: Record<NotifiableOrderStatus, string> = {
  Confirmed: "email_sent_confirmed",
  Shipped: "email_sent_shipped",
  Delivered: "email_sent_delivered",
  Cancelled: "email_sent_cancelled",
};

function isNotifiableOrderStatus(value: unknown): value is NotifiableOrderStatus {
  return (
    value === "Confirmed" ||
    value === "Shipped" ||
    value === "Delivered" ||
    value === "Cancelled"
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Lightweight in-memory rate limit for public contact enquiries (per IP, 5 per 10 min)
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const enquiryHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (enquiryHits.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    enquiryHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  enquiryHits.set(ip, recent);
  return false;
}

function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

function isMissingColumnError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === "42703" || Boolean(error.message?.includes("does not exist"));
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => null)) as
      | {
          type?: "new_enquiry";
          name?: unknown;
          email?: unknown;
          phone?: unknown;
          message?: unknown;
        }
      | {
          type?: "order_status";
          orderId?: unknown;
          status?: unknown;
        }
      | {
          type?: "new_order_paid";
          orderId?: unknown;
          razorpay_order_id?: unknown;
          razorpay_payment_id?: unknown;
          razorpay_signature?: unknown;
        }
      | null;

    if (!body || typeof body !== "object") {
      return NextResponse.json({ ok: false, error: "Invalid JSON request body." }, { status: 400 });
    }

    // 1. PUBLIC CONTACT ENQUIRY (validated + rate-limited)
    if (body.type === "new_enquiry") {
      const ip = getClientIp(req);
      if (isRateLimited(ip)) {
        return NextResponse.json(
          { ok: false, error: "Too many enquiries sent. Please try again in a few minutes." },
          { status: 429 }
        );
      }

      const name = typeof body.name === "string" ? body.name.trim() : "";
      const email = typeof body.email === "string" ? body.email.trim() : "";
      const phone = typeof body.phone === "string" ? body.phone.trim() : "";
      const message = typeof body.message === "string" ? body.message.trim() : "";

      if (!name || name.length > 120) {
        return NextResponse.json({ ok: false, error: "Please provide a valid name." }, { status: 400 });
      }
      if (!EMAIL_RE.test(email) || email.length > 180) {
        return NextResponse.json({ ok: false, error: "Please provide a valid email address." }, { status: 400 });
      }
      if (phone.length > 30) {
        return NextResponse.json({ ok: false, error: "Phone number is too long." }, { status: 400 });
      }
      if (!message || message.length > 4000) {
        return NextResponse.json({ ok: false, error: "Please provide a valid enquiry message." }, { status: 400 });
      }

      const res = await sendContactEnquiryEmail({ name, email, phone, message });
      return NextResponse.json(
        { ok: res.ok, error: res.error },
        { status: res.ok ? 200 : res.status || 502 }
      );
    }

    // 2. ADMIN-ONLY ORDER STATUS EMAIL (strict Bearer JWT + profiles.role === 'admin')
    if (body.type === "order_status") {
      const admin = getSupabaseAdmin();
      if (!admin) {
        return NextResponse.json(
          { ok: false, error: "SUPABASE_SERVICE_ROLE_KEY is not configured." },
          { status: 503 }
        );
      }

      const authHeader = req.headers.get("authorization") || "";
      const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
      if (!token) {
        return NextResponse.json(
          { ok: false, error: "Authentication required." },
          { status: 401 }
        );
      }

      const { data: userData, error: userErr } = await admin.auth.getUser(token);
      if (userErr || !userData?.user) {
        return NextResponse.json(
          { ok: false, error: "Invalid or expired session token." },
          { status: 401 }
        );
      }

      const { data: profile, error: profErr } = await admin
        .from("profiles")
        .select("role")
        .eq("id", userData.user.id)
        .maybeSingle();

      if (profErr || profile?.role !== "admin") {
        return NextResponse.json(
          { ok: false, error: "Forbidden: administrator privileges required." },
          { status: 403 }
        );
      }

      const orderId = typeof body.orderId === "string" ? body.orderId.trim() : "";
      const status = body.status;

      if (!orderId || !isNotifiableOrderStatus(status)) {
        return NextResponse.json(
          { ok: false, error: "Invalid orderId or unsupported status for email notification." },
          { status: 400 }
        );
      }

      const { data: order, error: orderErr } = await admin
        .from("orders")
        .select("*")
        .eq("id", orderId)
        .maybeSingle();

      if (orderErr) {
        return NextResponse.json({ ok: false, error: orderErr.message }, { status: 500 });
      }
      if (!order) {
        return NextResponse.json({ ok: false, error: "Order not found." }, { status: 404 });
      }

      const flagCol = STATUS_EMAIL_FLAGS[status];

      // Atomic deduplication claim before sending (prevents concurrent duplicate emails)
      const { data: claimedOrder, error: claimErr } = await admin
        .from("orders")
        .update({ [flagCol]: true })
        .eq("id", order.id)
        .eq(flagCol, false)
        .select("*")
        .maybeSingle();

      if (claimErr && !isMissingColumnError(claimErr)) {
        return NextResponse.json({ ok: false, error: claimErr.message }, { status: 500 });
      }
      if (!claimErr && !claimedOrder) {
        return NextResponse.json({ ok: true, duplicate: true }, { status: 200 });
      }

      // Best-effort fetch of order line items for rich status email details
      const { data: orderItems } = await admin
        .from("order_items")
        .select("name, variant, quantity, price")
        .eq("order_id", order.id);

      const res = await sendOrderStatusEmail({
        orderId: String(order.id),
        customerName: String(order.customer_name || "Customer"),
        customerEmail: String(order.customer_email || ""),
        status,
        total: typeof order.total === "number" ? order.total : Number(order.total || 0),
        paymentMethod: order.payment_method ? String(order.payment_method) : undefined,
        paymentStatus: order.payment_status ? String(order.payment_status) : undefined,
        items: Array.isArray(orderItems)
          ? orderItems.map((item) => ({
              name: String(item.name || "Jewellery Item"),
              variant: item.variant ? String(item.variant) : undefined,
              quantity: Number(item.quantity || 1),
              price: Number(item.price || 0),
            }))
          : undefined,
      });

      if (!res.ok) {
        // Release claim only when sending failed so admin can retry
        if (!claimErr) {
          await admin.from("orders").update({ [flagCol]: false }).eq("id", order.id);
        }
        return NextResponse.json(
          { ok: false, error: res.error },
          { status: res.status || 502 }
        );
      }

      if (claimErr && isMissingColumnError(claimErr)) {
        return NextResponse.json({
          ok: true,
          warning: `Email sent, but column '${flagCol}' is missing. Run supabase/order_status_emails.sql.`,
        });
      }

      return NextResponse.json({ ok: true }, { status: 200 });
    }

    // 3. VERIFIED-PAYMENT NEW ORDER EMAILS (strict DB binding, atomic claim, zero client fallback)
    if (body.type === "new_order_paid") {
      const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
      if (!keySecret) {
        return NextResponse.json(
          { ok: false, error: "RAZORPAY_KEY_SECRET is not configured." },
          { status: 503 }
        );
      }

      const admin = getSupabaseAdmin();
      if (!admin) {
        return NextResponse.json(
          { ok: false, error: "SUPABASE_SERVICE_ROLE_KEY is not configured." },
          { status: 503 }
        );
      }

      const rzpOrderId =
        typeof body.razorpay_order_id === "string" ? body.razorpay_order_id.trim() : "";
      const rzpPaymentId =
        typeof body.razorpay_payment_id === "string" ? body.razorpay_payment_id.trim() : "";
      const rzpSignature =
        typeof body.razorpay_signature === "string" ? body.razorpay_signature.trim() : "";
      const orderId = typeof body.orderId === "string" ? body.orderId.trim() : "";

      if (
        !rzpOrderId ||
        !rzpPaymentId ||
        !rzpSignature ||
        !orderId ||
        orderId.length > 64 ||
        rzpOrderId.length > 100 ||
        rzpPaymentId.length > 100 ||
        rzpSignature.length > 200
      ) {
        return NextResponse.json(
          { ok: false, error: "Missing or invalid payment verification fields or orderId." },
          { status: 400 }
        );
      }

      const expected = crypto
        .createHmac("sha256", keySecret)
        .update(`${rzpOrderId}|${rzpPaymentId}`)
        .digest("hex");

      const expectedBuf = Buffer.from(expected, "utf8");
      const actualBuf = Buffer.from(rzpSignature, "utf8");
      const sigValid =
        expectedBuf.length === actualBuf.length &&
        crypto.timingSafeEqual(expectedBuf, actualBuf);

      if (!sigValid) {
        return NextResponse.json(
          { ok: false, error: "Invalid payment signature." },
          { status: 403 }
        );
      }

      // Require the order to exist in Supabase
      const { data: existingOrder, error: orderErr } = await admin
        .from("orders")
        .select("*")
        .eq("id", orderId)
        .maybeSingle();

      if (orderErr) {
        return NextResponse.json({ ok: false, error: orderErr.message }, { status: 500 });
      }
      if (!existingOrder) {
        return NextResponse.json({ ok: false, error: "Order not found." }, { status: 404 });
      }

      // Verify strict payment-to-order binding (never trust mismatched or replayed IDs)
      if (!existingOrder.razorpay_order_id || existingOrder.razorpay_order_id !== rzpOrderId) {
        return NextResponse.json(
          { ok: false, error: "Razorpay order ID does not match this order." },
          { status: 403 }
        );
      }

      if (
        existingOrder.razorpay_payment_id &&
        existingOrder.razorpay_payment_id !== rzpPaymentId
      ) {
        return NextResponse.json(
          { ok: false, error: "Order is already linked to a different payment ID." },
          { status: 409 }
        );
      }

      // Reject if this payment ID is already linked to a DIFFERENT order
      const { data: otherOrder } = await admin
        .from("orders")
        .select("id")
        .eq("razorpay_payment_id", rzpPaymentId)
        .neq("id", orderId)
        .maybeSingle();

      if (otherOrder) {
        return NextResponse.json(
          { ok: false, error: "Payment ID is already linked to another order." },
          { status: 409 }
        );
      }

      // Independent atomic claims & delivery for customer and admin emails
      const dispatch = await dispatchNewOrderEmailsAtomic(admin, orderId);

      const customerDone = dispatch.customerSent || dispatch.customerDuplicate;
      const adminDone = dispatch.adminSent || dispatch.adminDuplicate;

      if (!customerDone && !adminDone) {
        const errors = [dispatch.customerError, dispatch.adminError].filter(Boolean).join("; ");
        return NextResponse.json(
          { ok: false, error: errors || "Failed to send order emails." },
          { status: 502 }
        );
      }

      if (dispatch.customerDuplicate && dispatch.adminDuplicate) {
        return NextResponse.json({ ok: true, duplicate: true }, { status: 200 });
      }

      const partial = !customerDone || !adminDone;
      const warning = partial
        ? [
            !customerDone ? `Customer email failed: ${dispatch.customerError || "unknown"}` : null,
            !adminDone ? `Admin email failed: ${dispatch.adminError || "unknown"}` : null,
          ]
            .filter(Boolean)
            .join("; ")
        : undefined;

      return NextResponse.json(
        {
          ok: true,
          partial,
          customerSent: dispatch.customerSent,
          adminSent: dispatch.adminSent,
          ...(warning ? { warning } : {}),
        },
        { status: 200 }
      );
    }

    return NextResponse.json({ ok: false, error: "Unsupported email type." }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Email route error.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
