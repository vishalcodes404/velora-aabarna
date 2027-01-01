import type { SupabaseClient } from "@supabase/supabase-js";
import {
  sendNewOrderAdminEmail,
  sendNewOrderCustomerEmail,
  type NewOrderEmailParams,
  type OrderEmailLineItem,
} from "@/lib/email";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface NewOrderDispatchResult {
  customerSent: boolean;
  customerDuplicate: boolean;
  customerError?: string;
  adminSent: boolean;
  adminDuplicate: boolean;
  adminError?: string;
}

/**
 * Server-only atomic dispatcher for new-order customer & admin emails.
 * Claims `email_sent_new_order_customer` and `email_sent_new_order_admin`
 * independently so a partial failure can be retried safely without
 * duplicating the recipient who already received their email.
 */
export async function dispatchNewOrderEmailsAtomic(
  admin: SupabaseClient,
  orderId: string
): Promise<NewOrderDispatchResult> {
  const result: NewOrderDispatchResult = {
    customerSent: false,
    customerDuplicate: false,
    adminSent: false,
    adminDuplicate: false,
  };

  // Independent atomic claims before sending
  const [customerClaimRes, adminClaimRes] = await Promise.all([
    admin
      .from("orders")
      .update({ email_sent_new_order_customer: true })
      .eq("id", orderId)
      .eq("email_sent_new_order_customer", false)
      .select("*")
      .maybeSingle(),
    admin
      .from("orders")
      .update({ email_sent_new_order_admin: true })
      .eq("id", orderId)
      .eq("email_sent_new_order_admin", false)
      .select("*")
      .maybeSingle(),
  ]);

  const customerOrder = customerClaimRes.data;
  const adminOrder = adminClaimRes.data;

  if (!customerClaimRes.error && !customerOrder) result.customerDuplicate = true;
  if (!adminClaimRes.error && !adminOrder) result.adminDuplicate = true;

  if (customerClaimRes.error) result.customerError = customerClaimRes.error.message;
  if (adminClaimRes.error) result.adminError = adminClaimRes.error.message;

  const order = customerOrder || adminOrder;
  if (!order) {
    return result;
  }

  // Fetch trusted line items once from Supabase
  const { data: rows } = await admin
    .from("order_items")
    .select("name, variant, quantity, price")
    .eq("order_id", orderId);

  const items: OrderEmailLineItem[] | undefined = Array.isArray(rows)
    ? rows.map((item) => ({
        name: String(item.name || "Jewellery Item"),
        variant: item.variant ? String(item.variant) : undefined,
        quantity: Number(item.quantity || 1),
        price: Number(item.price || 0),
      }))
    : undefined;

  const params: NewOrderEmailParams = {
    orderId: String(order.id),
    customerName: String(order.customer_name || "Customer"),
    customerEmail: String(order.customer_email || "").trim(),
    customerPhone: String(order.customer_phone || ""),
    total: Number(order.total || 0),
    paymentMethod: String(order.payment_method || "Online Payment"),
    paymentStatus: String(order.payment_status || "paid"),
    items,
  };

  const tasks: Promise<void>[] = [];

  if (customerOrder) {
    tasks.push(
      (async () => {
        if (!EMAIL_RE.test(params.customerEmail)) {
          result.customerError = "Order does not have a valid customer email.";
          await admin
            .from("orders")
            .update({ email_sent_new_order_customer: false })
            .eq("id", orderId);
          return;
        }
        const res = await sendNewOrderCustomerEmail(params);
        if (res.ok) {
          result.customerSent = true;
        } else {
          result.customerError = res.error || "Customer email failed.";
          await admin
            .from("orders")
            .update({ email_sent_new_order_customer: false })
            .eq("id", orderId);
        }
      })()
    );
  }

  if (adminOrder) {
    tasks.push(
      (async () => {
        const res = await sendNewOrderAdminEmail(params);
        if (res.ok) {
          result.adminSent = true;
        } else {
          result.adminError = res.error || "Admin email failed.";
          await admin
            .from("orders")
            .update({ email_sent_new_order_admin: false })
            .eq("id", orderId);
        }
      })()
    );
  }

  await Promise.all(tasks);

  // Keep legacy combined flag true once both recipients have been delivered
  const customerDone = result.customerSent || result.customerDuplicate;
  const adminDone = result.adminSent || result.adminDuplicate;
  if (customerDone && adminDone) {
    await admin
      .from("orders")
      .update({ email_sent_new_order: true })
      .eq("id", orderId);
  }

  return result;
}
