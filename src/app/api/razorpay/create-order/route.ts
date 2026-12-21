import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { calculateDelivery } from "@/lib/format";

interface RequestedItem {
  productId: string;
  variant?: string;
  quantity: number;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: Request) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Razorpay keys are not configured on the server." },
        { status: 500 }
      );
    }

    const body = (await req.json()) as {
      items?: RequestedItem[];
      receipt?: string;
      notes?: Record<string, string>;
    };

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "Order items are required for server-side price verification." },
        { status: 400 }
      );
    }

    // Validate quantities strictly
    for (const item of body.items) {
      const qty = Number(item.quantity);
      if (!item.productId || !Number.isInteger(qty) || qty <= 0 || qty > 50) {
        return NextResponse.json(
          { error: "Invalid product ID or quantity." },
          { status: 400 }
        );
      }
    }

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json(
        { error: "Supabase is not configured on the server for price verification." },
        { status: 500 }
      );
    }

    const allUuids = body.items.every((i) => UUID_RE.test(i.productId));
    if (!allUuids) {
      return NextResponse.json(
        { error: "Products must be synced in Supabase before payment can be verified." },
        { status: 400 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const productIds = Array.from(new Set(body.items.map((i) => i.productId)));
    const { data: dbProducts, error: prodError } = await supabase
      .from("products")
      .select("id, name, price, stock, published")
      .in("id", productIds);

    if (prodError || !dbProducts) {
      return NextResponse.json(
        { error: prodError?.message || "Failed to fetch product prices from database." },
        { status: 500 }
      );
    }

    const productMap = new Map(dbProducts.map((p) => [String(p.id), p]));

    // Aggregate quantities per product to catch split-line overselling
    const totalQtyByProduct = new Map<string, number>();
    let subtotal = 0;

    for (const item of body.items) {
      const prod = productMap.get(item.productId);
      if (!prod) {
        return NextResponse.json(
          { error: `Product ${item.productId} does not exist.` },
          { status: 400 }
        );
      }
      if (!prod.published) {
        return NextResponse.json(
          { error: `"${prod.name}" is currently unavailable.` },
          { status: 400 }
        );
      }

      const aggregated = (totalQtyByProduct.get(item.productId) || 0) + item.quantity;
      totalQtyByProduct.set(item.productId, aggregated);

      if (Number(prod.stock) < aggregated) {
        return NextResponse.json(
          {
            error: `Insufficient stock for "${prod.name}" (${prod.stock} available, ${aggregated} requested).`,
          },
          { status: 409 }
        );
      }

      subtotal += Number(prod.price) * item.quantity;
    }

    const deliveryCharge = calculateDelivery(subtotal);
    const totalInRupees = subtotal + deliveryCharge;

    if (!Number.isFinite(totalInRupees) || totalInRupees <= 0) {
      return NextResponse.json({ error: "Computed order total is invalid." }, { status: 400 });
    }

    const amountPaise = Math.round(totalInRupees * 100);
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: (body.receipt || `va_${Date.now()}`).slice(0, 40),
        notes: {
          ...(body.notes || {}),
          server_subtotal: String(subtotal),
          server_delivery: String(deliveryCharge),
          server_total: String(totalInRupees),
        },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.error?.description || "Failed to create Razorpay order." },
        { status: response.status }
      );
    }

    return NextResponse.json({
      id: data.id,
      amount: data.amount,
      currency: data.currency,
      keyId,
      subtotal,
      deliveryCharge,
      total: totalInRupees,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected payment server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
