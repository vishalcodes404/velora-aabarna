import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Razorpay keys are not configured on the server." },
        { status: 500 }
      );
    }

    const body = (await req.json()) as {
      amount?: number;
      receipt?: string;
      notes?: Record<string, string>;
    };

    const amountInRupees = Number(body.amount);
    if (!Number.isFinite(amountInRupees) || amountInRupees <= 0) {
      return NextResponse.json({ error: "Invalid order amount." }, { status: 400 });
    }

    const amountPaise = Math.round(amountInRupees * 100);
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
        notes: body.notes || {},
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
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected payment server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
