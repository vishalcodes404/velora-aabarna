"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, Package, Search } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatDate, formatINR } from "@/lib/format";

export default function OrdersPage() {
  const { orders, currentCustomer } = useStore();
  const [query, setQuery] = useState("");

  // Strictly isolate orders: logged-out guests can never see any customer orders
  if (!currentCustomer) {
    return (
      <div className="min-h-[75vh] bg-[#F8F5EE]">
        <div className="border-b border-[#DFD6C5] bg-[#102A25] py-12 text-center text-[#F8F5EE]">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#DCC082]">
            Order Tracking
          </p>
          <h1 className="mt-2 font-serif text-4xl font-light">Your Orders</h1>
        </div>
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <div className="border border-[#DFD6C5] bg-[#EEE7D8]/45 px-6 py-14">
            <Lock className="mx-auto h-10 w-10 text-[#073D35]/60" strokeWidth={1.4} />
            <h2 className="mt-4 font-serif text-2xl text-[#073D35]">Sign In to View Orders</h2>
            <p className="mt-2 text-sm text-[#81786B]">
              For your privacy, order history is only visible when signed in to your account.
            </p>
            <Link
              href="/account"
              className="mt-6 inline-block bg-[#073D35] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#F8F5EE] hover:bg-[#102A25]"
            >
              Sign In / Register
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const myOrders = orders.filter(
    (order) =>
      order.customerId === currentCustomer.id ||
      order.customer.email.toLowerCase() === currentCustomer.email.toLowerCase()
  );

  const visibleOrders = myOrders.filter((order) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      order.id.toLowerCase().includes(q) ||
      order.items.some((i) => i.name.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-[75vh] bg-[#F8F5EE]">
      <div className="border-b border-[#DFD6C5] bg-[#102A25] py-12 text-center text-[#F8F5EE]">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#DCC082]">
          Order Tracking
        </p>
        <h1 className="mt-2 font-serif text-4xl font-light">Your Orders</h1>
        <p className="mx-auto mt-2 max-w-lg px-4 text-xs text-[#EEE7D8]/75 sm:text-sm">
          Private order history for {currentCustomer.fullName}.
        </p>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#81786B]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search your orders by Order ID or jewellery name..."
              className="w-full border border-[#DFD6C5] bg-white/80 py-2.5 pl-10 pr-4 text-sm text-[#24231F] placeholder-[#81786B] focus:border-[#073D35] focus:outline-none"
            />
          </div>
          <Link
            href="/shop"
            className="bg-[#073D35] px-6 py-2.5 text-center text-xs font-medium uppercase tracking-[0.18em] text-[#F8F5EE] hover:bg-[#102A25]"
          >
            Continue Shopping
          </Link>
        </div>

        {visibleOrders.length === 0 ? (
          <div className="border border-[#DFD6C5] bg-[#EEE7D8]/40 px-6 py-16 text-center">
            <Package className="mx-auto h-10 w-10 text-[#073D35]/55" strokeWidth={1.3} />
            <h2 className="mt-4 font-serif text-2xl text-[#073D35]">No orders yet</h2>
            <p className="mt-2 text-sm text-[#81786B]">
              When you place an order, it will appear securely right here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {visibleOrders.map((order) => (
              <article
                key={order.id}
                className="border border-[#DFD6C5] bg-white/75 p-6 transition hover:border-[#C5A15B]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEE7D8] pb-4">
                  <div>
                    <p className="font-serif text-xl font-medium text-[#073D35]">{order.id}</p>
                    <p className="text-xs text-[#81786B]">
                      {formatDate(order.createdAt)} &bull; {order.paymentMethod.replace(" (Demo)", "")}
                    </p>
                  </div>
                  <span className="border border-[#C5A15B] bg-[#EEE7D8] px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-[#073D35]">
                    {order.status}
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-4 text-sm">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-14 w-12 shrink-0 bg-[#EEE7D8] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-[#24231F]">{item.name}</p>
                        <p className="text-xs text-[#81786B]">
                          {item.variant} &bull; Qty: {item.quantity}
                        </p>
                      </div>
                      <span className="font-medium text-[#073D35]">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EEE7D8] pt-3 text-sm">
                  <span className="text-xs text-[#81786B]">
                    Delivery: {order.customer.city}, {order.customer.state} — {order.customer.pinCode}
                  </span>
                  <span className="font-medium text-[#073D35]">
                    Total: {formatINR(order.total)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
