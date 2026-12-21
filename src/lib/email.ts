/**
 * Server-only Resend email helper.
 * NEVER import this file inside any "use client" component.
 */

interface SendEmailParams {
  to: string | string[];
  subject: string;
  html: string;
}

export async function sendEmail({
  to,
  subject,
  html,
}: SendEmailParams): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim() || "Velora Aabarna <onboarding@resend.dev>";

  if (!apiKey) {
    return { ok: false, error: "RESEND_API_KEY is not configured." };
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
        to: Array.isArray(to) ? to : [to],
        subject,
        html,
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      return { ok: false, error: `Resend error (${res.status}): ${text}` };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to send email.",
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
          ${title}
        </h2>
        ${bodyHtml}
      </div>
      <div style="background:#102A25;color:#EEE7D8;padding:16px;text-align:center;font-family:Arial,sans-serif;font-size:11px;">
        Velora Aabarna &bull; WhatsApp: +91 8072 732 385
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
}) {
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL?.trim();
  const formattedTotal = `₹${Math.round(params.total).toLocaleString("en-IN")}`;

  const customerHtml = wrapEmailLayout(
    "Order Confirmation",
    `<p>Dear ${params.customerName},</p>
     <p>Thank you for choosing Velora Aabarna. Your order <strong>${params.orderId}</strong> has been received.</p>
     <p><strong>Total:</strong> ${formattedTotal}<br/>
        <strong>Payment Method:</strong> ${params.paymentMethod}<br/>
        <strong>Payment Status:</strong> ${params.paymentStatus}</p>
     <p>We will notify you again once your order has been shipped.</p>`
  );

  const results = [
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
          `<p><strong>Customer:</strong> ${params.customerName} (${params.customerEmail})</p>
           <p><strong>Total:</strong> ${formattedTotal}</p>
           <p><strong>Payment:</strong> ${params.paymentMethod} (${params.paymentStatus})</p>`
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
}) {
  const headline =
    params.status === "Shipped"
      ? "Your Order Has Been Shipped"
      : "Your Order Has Been Delivered";

  return sendEmail({
    to: params.customerEmail,
    subject: `${headline} — ${params.orderId} | Velora Aabarna`,
    html: wrapEmailLayout(
      headline,
      `<p>Dear ${params.customerName},</p>
       <p>Your Velora Aabarna order <strong>${params.orderId}</strong> is now marked as <strong>${params.status}</strong>.</p>
       <p>If you have any questions, reach us anytime on WhatsApp at <strong>+91 8072 732 385</strong>.</p>`
    ),
  });
}

export async function sendContactEnquiryEmail(params: {
  name: string;
  email: string;
  phone?: string;
  message: string;
}) {
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL?.trim();
  if (!adminEmail) return { ok: false, error: "ADMIN_NOTIFICATION_EMAIL not set." };

  return sendEmail({
    to: adminEmail,
    subject: `New Enquiry from ${params.name} | Velora Aabarna`,
    html: wrapEmailLayout(
      "New Contact Enquiry",
      `<p><strong>Name:</strong> ${params.name}</p>
       <p><strong>Email:</strong> ${params.email}</p>
       <p><strong>Phone:</strong> ${params.phone || "—"}</p>
       <p><strong>Message:</strong><br/>${params.message.replace(/\n/g, "<br/>")}</p>`
    ),
  });
}
