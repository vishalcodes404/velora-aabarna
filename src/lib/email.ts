/**
 * Server-only Resend email helper.
 * NEVER import this file inside any "use client" component.
 */

export interface EmailResult {
  ok: boolean;
  error?: string;
  status?: number;
}

interface SendEmailParams {
  to: string | string[];
  subject: string;
  html: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHeader(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export async function sendEmail({
  to,
  subject,
  html,
}: SendEmailParams): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim() || "Velora Aabarna <onboarding@resend.dev>";

  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      error: "RESEND_API_KEY is not configured.",
    };
  }

  const recipients = (Array.isArray(to) ? to : [to])
    .map((addr) => addr.trim())
    .filter((addr) => EMAIL_RE.test(addr));

  if (recipients.length === 0) {
    return {
      ok: false,
      status: 400,
      error: "No valid recipient email address provided.",
    };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: recipients,
        subject: sanitizeHeader(subject),
        html,
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      return {
        ok: false,
        status: 502,
        error: `Resend API error (${res.status}): ${text}`,
      };
    }
    return { ok: true, status: 200 };
  } catch (err) {
    return {
      ok: false,
      status: 502,
      error: err instanceof Error ? err.message : "Failed to reach Resend API.",
    };
  }
}

function wrapEmailLayout(title: string, bodyHtml: string): string {
  return `
  <div style="background:#F8F5EE;padding:28px;font-family:Georgia,serif;color:#24231F;">
    <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #DFD6C5;">
      <div style="background:#073D35;padding:24px;text-align:center;">
        <p style="margin:0;color:#DCC082;font-size:10px;letter-spacing:3px;text-transform:uppercase;">
          The Art of Timeless Adornment
        </p>
        <h1 style="margin:8px 0 0;color:#F8F5EE;font-weight:400;letter-spacing:4px;font-size:22px;">
          VELORA AABARNA
        </h1>
      </div>
      <div style="padding:28px;font-family:Arial,sans-serif;font-size:14px;line-height:1.6;">
        <h2 style="margin:0 0 14px;color:#073D35;font-family:Georgia,serif;font-weight:400;font-size:22px;">
          ${escapeHtml(title)}
        </h2>
        ${bodyHtml}
      </div>
      <div style="background:#102A25;color:#EEE7D8;padding:16px;text-align:center;font-family:Arial,sans-serif;font-size:11px;">
        Velora Aabarna &bull; WhatsApp: +91 88072 22385
      </div>
    </div>
  </div>`;
}

export async function sendNewOrderEmail(params: {
  orderId: string;
  customerName: string;
  customerEmail: string;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
}): Promise<EmailResult[]> {
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL?.trim();
  const formattedTotal = `₹${Math.round(params.total).toLocaleString("en-IN")}`;

  const safeOrderId = escapeHtml(params.orderId);
  const safeName = escapeHtml(params.customerName);
  const safeEmail = escapeHtml(params.customerEmail);
  const safeMethod = escapeHtml(params.paymentMethod);
  const safeStatus = escapeHtml(params.paymentStatus);

  const customerHtml = wrapEmailLayout(
    "Order Confirmation",
    `<p>Dear ${safeName},</p>
     <p>Thank you for choosing Velora Aabarna. Your order <strong>${safeOrderId}</strong> has been received.</p>
     <p><strong>Total:</strong> ${escapeHtml(formattedTotal)}<br/>
        <strong>Payment Method:</strong> ${safeMethod}<br/>
        <strong>Payment Status:</strong> ${safeStatus}</p>
     <p>We will notify you again once your order has been shipped.</p>`
  );

  const results: Promise<EmailResult>[] = [
    sendEmail({
      to: params.customerEmail,
      subject: `Order Confirmed — ${params.orderId} | Velora Aabarna`,
      html: customerHtml,
    }),
  ];

  if (adminEmail) {
    results.push(
      sendEmail({
        to: adminEmail,
        subject: `New Order ${params.orderId} (${formattedTotal})`,
        html: wrapEmailLayout(
          `New Order: ${params.orderId}`,
          `<p><strong>Customer:</strong> ${safeName} (${safeEmail})</p>
           <p><strong>Total:</strong> ${escapeHtml(formattedTotal)}</p>
           <p><strong>Payment:</strong> ${safeMethod} (${safeStatus})</p>`
        ),
      })
    );
  }

  return Promise.all(results);
}

export async function sendOrderStatusEmail(params: {
  orderId: string;
  customerName: string;
  customerEmail: string;
  status: "Shipped" | "Delivered";
}): Promise<EmailResult> {
  const headline =
    params.status === "Shipped"
      ? "Your Order Has Been Shipped"
      : "Your Order Has Been Delivered";

  const safeOrderId = escapeHtml(params.orderId);
  const safeName = escapeHtml(params.customerName);
  const safeStatus = escapeHtml(params.status);

  return sendEmail({
    to: params.customerEmail,
    subject: `${headline} — ${params.orderId} | Velora Aabarna`,
    html: wrapEmailLayout(
      headline,
      `<p>Dear ${safeName},</p>
       <p>Your Velora Aabarna order <strong>${safeOrderId}</strong> is now marked as <strong>${safeStatus}</strong>.</p>
       <p>If you have any questions, reach us anytime on WhatsApp at <strong>+91 88072 22385</strong>.</p>`
    ),
  });
}

export async function sendContactEnquiryEmail(params: {
  name: string;
  email: string;
  phone?: string;
  message: string;
}): Promise<EmailResult> {
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL?.trim();
  if (!adminEmail) {
    return {
      ok: false,
      status: 503,
      error: "ADMIN_NOTIFICATION_EMAIL is not configured.",
    };
  }

  const safeName = escapeHtml(params.name);
  const safeEmail = escapeHtml(params.email);
  const safePhone = escapeHtml(params.phone || "—");
  const safeMessage = escapeHtml(params.message).replace(/\r?\n/g, "<br/>");

  return sendEmail({
    to: adminEmail,
    subject: `New Enquiry from ${params.name} | Velora Aabarna`,
    html: wrapEmailLayout(
      "New Contact Enquiry",
      `<p><strong>Name:</strong> ${safeName}</p>
       <p><strong>Email:</strong> ${safeEmail}</p>
       <p><strong>Phone:</strong> ${safePhone}</p>
       <p><strong>Message:</strong><br/>${safeMessage}</p>`
    ),
  });
}
