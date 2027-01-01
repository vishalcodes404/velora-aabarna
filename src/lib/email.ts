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

function buildOrderItemsHtml(items?: OrderEmailLineItem[]): string {
  if (!items || items.length === 0) return "";
  return `<div style="margin:16px 0;border-top:1px solid #EEE7D8;border-bottom:1px solid #EEE7D8;padding:12px 0;">
           <p style="margin:0 0 8px;color:#073D35;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;"><strong>Purchased Products</strong></p>
           <ul style="margin:0;padding-left:18px;font-size:13px;color:#24231F;">
             ${items
               .map((item) => {
                 const safeItemName = escapeHtml(item.name);
                 const safeVariant = item.variant ? ` (${escapeHtml(item.variant)})` : "";
                 const safeQty = escapeHtml(item.quantity);
                 const linePrice = escapeHtml(
                   `₹${Math.round(item.price * item.quantity).toLocaleString("en-IN")}`
                 );
                 return `<li style="margin:4px 0;">${safeItemName}${safeVariant} &times; ${safeQty} — ${linePrice}</li>`;
               })
               .join("")}
           </ul>
         </div>`;
}

export interface NewOrderEmailParams {
  orderId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  items?: OrderEmailLineItem[];
}

export async function sendNewOrderCustomerEmail(
  params: NewOrderEmailParams
): Promise<EmailResult> {
  const formattedTotal = `₹${Math.round(params.total).toLocaleString("en-IN")}`;
  const safeOrderId = escapeHtml(params.orderId);
  const safeName = escapeHtml(params.customerName);
  const safeMethod = escapeHtml(params.paymentMethod);
  const safeStatus = escapeHtml(params.paymentStatus);

  const customerHtml = wrapEmailLayout(
    "Order Confirmation",
    `<p>Dear ${safeName},</p>
     <p>Thank you for choosing Velora Aabarna. Your order <strong>${safeOrderId}</strong> has been received and confirmed.</p>
     <p style="background:#F8F5EE;border:1px solid #EEE7D8;padding:12px 14px;font-size:13px;margin:16px 0;">
        <strong>Order ID:</strong> ${safeOrderId}<br/>
        <strong>Total Amount:</strong> ${escapeHtml(formattedTotal)}<br/>
        <strong>Payment Method:</strong> ${safeMethod}<br/>
        <strong>Payment Status:</strong> ${safeStatus}
     </p>
     ${buildOrderItemsHtml(params.items)}
     <p>We will notify you again once your order has been shipped.</p>`
  );

  return sendEmail({
    to: params.customerEmail,
    subject: `Order Confirmed — ${params.orderId} | Velora Aabarna`,
    html: customerHtml,
  });
}

export async function sendNewOrderAdminEmail(
  params: NewOrderEmailParams
): Promise<EmailResult> {
  const adminEmail =
    process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || "veloraaabarna@gmail.com";
  const formattedTotal = `₹${Math.round(params.total).toLocaleString("en-IN")}`;
  const safeOrderId = escapeHtml(params.orderId);
  const safeName = escapeHtml(params.customerName);
  const safeEmail = escapeHtml(params.customerEmail);
  const safePhone = escapeHtml(params.customerPhone || "—");
  const safeMethod = escapeHtml(params.paymentMethod);
  const safeStatus = escapeHtml(params.paymentStatus);

  return sendEmail({
    to: adminEmail,
    subject: "New Order Received - Velora Aabarna",
    html: wrapEmailLayout(
      `New Order Received: ${params.orderId}`,
      `<p style="background:#F8F5EE;border:1px solid #EEE7D8;padding:12px 14px;font-size:13px;margin:16px 0;">
         <strong>Order ID:</strong> ${safeOrderId}<br/>
         <strong>Customer Name:</strong> ${safeName}<br/>
         <strong>Email:</strong> ${safeEmail}<br/>
         <strong>Phone:</strong> ${safePhone}<br/>
         <strong>Total Amount:</strong> ${escapeHtml(formattedTotal)}<br/>
         <strong>Payment Method:</strong> ${safeMethod}<br/>
         <strong>Payment Status:</strong> ${safeStatus}
       </p>
       ${buildOrderItemsHtml(params.items)}`
    ),
  });
}

export async function sendNewOrderEmail(
  params: NewOrderEmailParams
): Promise<EmailResult[]> {
  return Promise.all([
    sendNewOrderCustomerEmail(params),
    sendNewOrderAdminEmail(params),
  ]);
}

export type NotifiableOrderStatus =
  | "Confirmed"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

export interface OrderEmailLineItem {
  name: string;
  variant?: string;
  quantity: number;
  price: number;
}

export async function sendOrderStatusEmail(params: {
  orderId: string;
  customerName: string;
  customerEmail: string;
  status: NotifiableOrderStatus;
  total?: number;
  paymentMethod?: string;
  paymentStatus?: string;
  items?: OrderEmailLineItem[];
}): Promise<EmailResult> {
  const statusCopy: Record<
    NotifiableOrderStatus,
    { headline: string; subject: string; message: string; note: string }
  > = {
    Confirmed: {
      headline: "Your Order Is Confirmed",
      subject: `Order Confirmed — ${params.orderId} | Velora Aabarna`,
      message: `We are delighted to let you know that your Velora Aabarna order <strong>${escapeHtml(params.orderId)}</strong> has been <strong>Confirmed</strong>.`,
      note: "Our team is carefully preparing your jewellery. We will email you again as soon as your order is shipped.",
    },
    Shipped: {
      headline: "Your Order Has Been Shipped",
      subject: `Your Order Has Been Shipped — ${params.orderId} | Velora Aabarna`,
      message: `Your Velora Aabarna order <strong>${escapeHtml(params.orderId)}</strong> is now marked as <strong>Shipped</strong> and is on its way to you.`,
      note: "Delivery typically takes 3 to 7 working days across India.",
    },
    Delivered: {
      headline: "Your Order Has Been Delivered",
      subject: `Your Order Has Been Delivered — ${params.orderId} | Velora Aabarna`,
      message: `Your Velora Aabarna order <strong>${escapeHtml(params.orderId)}</strong> has been marked as <strong>Delivered</strong>.`,
      note: "Thank you for adorning yourself with Velora Aabarna. Please keep an unboxing video if you need assistance with a damaged or wrong item within 24 hours of delivery.",
    },
    Cancelled: {
      headline: "Your Order Has Been Cancelled",
      subject: `Order Cancelled — ${params.orderId} | Velora Aabarna`,
      message: `Your Velora Aabarna order <strong>${escapeHtml(params.orderId)}</strong> has been marked as <strong>Cancelled</strong>.`,
      note: "If a payment was already completed, eligible refunds are processed within 5 to 7 working days to the original payment account. Reach us on WhatsApp if you need any help.",
    },
  };

  const copy = statusCopy[params.status];
  const safeOrderId = escapeHtml(params.orderId);
  const safeName = escapeHtml(params.customerName);
  const safeStatus = escapeHtml(params.status);

  const summaryRows: string[] = [
    `<strong>Order ID:</strong> ${safeOrderId}`,
    `<strong>Status:</strong> ${safeStatus}`,
  ];
  if (typeof params.total === "number" && Number.isFinite(params.total)) {
    const formattedTotal = `₹${Math.round(params.total).toLocaleString("en-IN")}`;
    summaryRows.push(`<strong>Total:</strong> ${escapeHtml(formattedTotal)}`);
  }
  if (params.paymentMethod) {
    summaryRows.push(`<strong>Payment Method:</strong> ${escapeHtml(params.paymentMethod)}`);
  }
  if (params.paymentStatus) {
    summaryRows.push(`<strong>Payment Status:</strong> ${escapeHtml(params.paymentStatus)}`);
  }

  const itemsHtml =
    params.items && params.items.length > 0
      ? `<div style="margin:16px 0;border-top:1px solid #EEE7D8;border-bottom:1px solid #EEE7D8;padding:12px 0;">
           <p style="margin:0 0 8px;color:#073D35;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;"><strong>Order Items</strong></p>
           <ul style="margin:0;padding-left:18px;font-size:13px;color:#24231F;">
             ${params.items
               .map((item) => {
                 const safeItemName = escapeHtml(item.name);
                 const safeVariant = item.variant ? ` (${escapeHtml(item.variant)})` : "";
                 const safeQty = escapeHtml(item.quantity);
                 const linePrice = escapeHtml(
                   `₹${Math.round(item.price * item.quantity).toLocaleString("en-IN")}`
                 );
                 return `<li style="margin:4px 0;">${safeItemName}${safeVariant} &times; ${safeQty} — ${linePrice}</li>`;
               })
               .join("")}
           </ul>
         </div>`
      : "";

  return sendEmail({
    to: params.customerEmail,
    subject: copy.subject,
    html: wrapEmailLayout(
      copy.headline,
      `<p>Dear ${safeName},</p>
       <p>${copy.message}</p>
       <p style="background:#F8F5EE;border:1px solid #EEE7D8;padding:12px 14px;font-size:13px;margin:16px 0;">
         ${summaryRows.join("<br/>")}
       </p>
       ${itemsHtml}
       <p>${copy.note}</p>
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
