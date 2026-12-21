"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Lock } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";
import type { Order, PaymentMethod } from "@/types/store";

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, handler: (res: { error?: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string; note: string }[] = [
  {
    value: "UPI (Demo)",
    label: "UPI",
    note: "Instant payment via any UPI app.",
  },
  {
    value: "Card (Demo)",
    label: "Credit / Debit Card",
    note: "Pay securely using Visa, Mastercard, or RuPay.",
  },
  {
    value: "Net Banking (Demo)",
    label: "Net Banking",
    note: "Pay directly through major Indian banks.",
  },
  {
    value: "Cash on Delivery (Demo)",
    label: "Cash on Delivery",
    note: "Pay upon doorstep delivery.",
  },
];

export default function CheckoutPage() {
  const {
    cart,
    products,
    cartSubtotal,
    cartDelivery,
    cartTotal,
    currentCustomer,
    placeDemoOrder,
  } = useStore();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI (Demo)");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (currentCustomer) {
      setFullName((v) => v || currentCustomer.fullName);
      setEmail((v) => v || currentCustomer.email);
      setPhone((v) => v || currentCustomer.phone);
      const addr = currentCustomer.addresses[0];
      if (addr) {
        setAddressLine1((v) => v || addr.addressLine1);
        setStreet((v) => v || addr.street);
        setCity((v) => v || addr.city);
        setState((v) => v || addr.state);
        setPinCode((v) => v || addr.pinCode);
      }
    }
  }, [currentCustomer]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

    if (!fullName.trim() || !phone.trim() || !email.trim() || !addressLine1.trim() || !street.trim() || !city.trim() || !state.trim() || !pinCode.trim()) {
      setError("Please complete all required delivery details.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^\d{6}$/.test(pinCode.trim())) {
      setError("Please enter a valid 6-digit PIN code.");
      return;
    }

    const customerInfo = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      addressLine1: addressLine1.trim(),
      street: street.trim(),
      city: city.trim(),
      state: state.trim(),
      pinCode: pinCode.trim(),
    };

    // Cash on Delivery skips online Razorpay payment
    if (paymentMethod === "Cash on Delivery (Demo)") {
      setSubmitting(true);
      const result = placeDemoOrder(customerInfo, paymentMethod);
      setSubmitting(false);
      if (!result.ok || !result.order) {
        setError(result.error || "Unable to place order.");
        return;
      }
      setConfirmedOrder(result.order);
      return;
    }

    // Online payment via Razorpay Checkout (UPI / Card / Net Banking)
    setSubmitting(true);
    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        setError("Unable to load Razorpay Checkout. Please check your internet connection.");
        setSubmitting(false);
        return;
      }

      const createRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((i) => ({
            productId: i.productId,
            variant: i.variant,
            quantity: i.quantity,
          })),
          receipt: `va_${Date.now()}`,
          notes: {
            customer_name: customerInfo.fullName,
            customer_email: customerInfo.email,
            selected_method: paymentMethod.replace(" (Demo)", ""),
          },
        }),
      });

      const orderData = (await createRes.json()) as {
        id?: string;
        amount?: number;
        currency?: string;
        keyId?: string;
        error?: string;
      };

      if (!createRes.ok || !orderData.id || !orderData.keyId) {
        setError(orderData.error || "Could not initiate Razorpay payment.");
        setSubmitting(false);
        return;
      }

      const options: Record<string, unknown> = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "VELORA AABARNA",
        description: "The Art of Timeless Adornment",
        image: `${window.location.origin}/images/velora-logo.jpg`,
        order_id: orderData.id,
        prefill: {
          name: customerInfo.fullName,
          email: customerInfo.email,
          contact: customerInfo.phone,
        },
        notes: {
          address: `${customerInfo.addressLine1}, ${customerInfo.street}, ${customerInfo.city} - ${customerInfo.pinCode}`,
        },
        theme: {
          color: "#073D35",
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
          },
        },
        handler: async (response: RazorpayResponse) => {
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = (await verifyRes.json()) as { verified?: boolean; error?: string };

            if (!verifyRes.ok || !verifyData.verified) {
              setError(verifyData.error || "Payment verification failed.");
              setSubmitting(false);
              return;
            }

            const result = placeDemoOrder(
              customerInfo,
              paymentMethod,
              `Razorpay Payment ID: ${response.razorpay_payment_id}`
            );

            setSubmitting(false);
            if (!result.ok || !result.order) {
              setError(result.error || "Payment succeeded, but saving order failed.");
              return;
            }
            setConfirmedOrder(result.order);
          } catch {
            setError("Network error while verifying payment.");
            setSubmitting(false);
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (resp) => {
        setError(resp?.error?.description || "Payment was unsuccessful. Please try again.");
        setSubmitting(false);
      });
      rzp.open();
    } catch {
      setError("Unable to connect to payment server. Please try again.");
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="min-h-[75vh] bg-[#F8F5EE] px-4 py-16">
        <div className="mx-auto max-w-2xl border border-[#C5A15B]/50 bg-[#EEE7D8]/45 p-8 text-center sm:p-12">
          <CheckCircle2 className="mx-auto h-12 w-12 text-[#073D35]" strokeWidth={1.5} />
          <p className="mt-4 text-[11px] uppercase tracking-[0.26em] text-[#9E7E3E]">
            Order Confirmed
          </p>
          <h1 className="mt-2 font-serif text-4xl font-light text-[#073D35]">
            Thank You, {confirmedOrder.customer.fullName.split(" ")[0]}
          </h1>
          <p className="mt-3 text-sm text-[#81786B]">
            Your order <strong className="text-[#073D35]">{confirmedOrder.id}</strong> has been
            confirmed. You can track it anytime from your Orders page.
          </p>

          <div className="mt-8 border-y border-[#DFD6C5] py-5 text-left text-sm">
            <div className="mb-3 flex justify-between">
              <span className="text-[#81786B]">Payment Method</span>
              <span className="font-medium text-[#24231F]">
                {confirmedOrder.paymentMethod.replace(" (Demo)", "")}
              </span>
            </div>
            {confirmedOrder.notes && (
              <div className="mb-3 flex justify-between">
                <span className="text-[#81786B]">Payment Reference</span>
                <span className="font-medium text-[#073D35]">{confirmedOrder.notes}</span>
              </div>
            )}
            <div className="mb-3 flex justify-between">
              <span className="text-[#81786B]">Delivery Address</span>
              <span className="max-w-xs text-right text-[#24231F]">
                {confirmedOrder.customer.addressLine1}, {confirmedOrder.customer.city} —{" "}
                {confirmedOrder.customer.pinCode}
              </span>
            </div>
            <div className="flex justify-between pt-2 text-base font-medium text-[#073D35]">
              <span>Order Total</span>
              <span>{formatINR(confirmedOrder.total)}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/orders"
              className="bg-[#073D35] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#F8F5EE] hover:bg-[#102A25]"
            >
              View Orders
            </Link>
            <Link
              href="/shop"
              className="border border-[#073D35] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#073D35] hover:bg-[#073D35] hover:text-[#F8F5EE]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[75vh] bg-[#F8F5EE]">
      <div className="border-b border-[#DFD6C5] bg-[#102A25] py-12 text-center text-[#F8F5EE]">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#DCC082]">
          Velora Aabarna
        </p>
        <h1 className="mt-2 font-serif text-4xl font-light">Checkout</h1>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

        {!currentCustomer ? (
          <div className="mx-auto max-w-md border border-[#DFD6C5] bg-[#EEE7D8]/40 px-6 py-16 text-center">
            <Lock className="mx-auto h-10 w-10 text-[#073D35]/60" strokeWidth={1.4} />
            <h2 className="mt-4 font-serif text-2xl text-[#073D35]">Sign In to Checkout</h2>
            <p className="mt-2 text-sm text-[#81786B]">
              Please sign in to your account before placing an order.
            </p>
            <Link
              href="/account"
              className="mt-6 inline-block bg-[#073D35] px-7 py-3 text-xs uppercase tracking-[0.18em] text-[#F8F5EE]"
            >
              Sign In / Register
            </Link>
          </div>
        ) : cart.length === 0 ? (
          <div className="mx-auto max-w-md border border-[#DFD6C5] bg-[#EEE7D8]/40 px-6 py-16 text-center">
            <h2 className="font-serif text-2xl text-[#073D35]">Your bag is empty</h2>
            <p className="mt-2 text-sm text-[#81786B]">Add a piece before proceeding to checkout.</p>
            <Link
              href="/shop"
              className="mt-6 inline-block bg-[#073D35] px-7 py-3 text-xs uppercase tracking-[0.18em] text-[#F8F5EE]"
            >
              Explore Shop
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-10 lg:grid-cols-3">
            {/* Customer Form */}
            <div className="space-y-8 lg:col-span-2">
              <div className="border border-[#DFD6C5] bg-white/60 p-6 sm:p-8">
                <h2 className="mb-6 font-serif text-2xl text-[#073D35]">Customer Details</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[#81786B]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      className="w-full border border-[#DFD6C5] bg-[#F8F5EE] px-4 py-2.5 text-sm focus:border-[#073D35] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[#81786B]">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      className="w-full border border-[#DFD6C5] bg-[#F8F5EE] px-4 py-2.5 text-sm focus:border-[#073D35] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[#81786B]">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full border border-[#DFD6C5] bg-[#F8F5EE] px-4 py-2.5 text-sm focus:border-[#073D35] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[#81786B]">
                      House / Flat Address *
                    </label>
                    <input
                      type="text"
                      value={addressLine1}
                      onChange={(e) => setAddressLine1(e.target.value)}
                      required
                      className="w-full border border-[#DFD6C5] bg-[#F8F5EE] px-4 py-2.5 text-sm focus:border-[#073D35] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[#81786B]">
                      Street / Locality *
                    </label>
                    <input
                      type="text"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      required
                      className="w-full border border-[#DFD6C5] bg-[#F8F5EE] px-4 py-2.5 text-sm focus:border-[#073D35] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[#81786B]">
                      City *
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                      className="w-full border border-[#DFD6C5] bg-[#F8F5EE] px-4 py-2.5 text-sm focus:border-[#073D35] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[#81786B]">
                      State *
                    </label>
                    <input
                      type="text"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      required
                      className="w-full border border-[#DFD6C5] bg-[#F8F5EE] px-4 py-2.5 text-sm focus:border-[#073D35] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs uppercase tracking-[0.14em] text-[#81786B]">
                      PIN Code *
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ""))}
                      placeholder="6-digit PIN"
                      required
                      className="w-full border border-[#DFD6C5] bg-[#F8F5EE] px-4 py-2.5 text-sm focus:border-[#073D35] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Demo Payment Options */}
              <div className="border border-[#DFD6C5] bg-white/60 p-6 sm:p-8">
                <h2 className="mb-2 font-serif text-2xl text-[#073D35]">
                  Payment Method
                </h2>
                <p className="mb-5 text-xs text-[#81786B]">
                  Select your preferred payment option to complete your order.
                </p>
                <div className="space-y-3">
                  {PAYMENT_OPTIONS.map((opt) => (
                    <label
                      key={opt.value}
                      className={`flex cursor-pointer items-start gap-3 border p-4 transition ${
                        paymentMethod === opt.value
                          ? "border-[#073D35] bg-[#073D35]/5"
                          : "border-[#DFD6C5] hover:border-[#C5A15B]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === opt.value}
                        onChange={() => setPaymentMethod(opt.value)}
                        className="mt-1 accent-[#073D35]"
                      />
                      <div>
                        <p className="text-sm font-medium text-[#24231F]">{opt.label}</p>
                        <p className="text-xs text-[#81786B]">{opt.note}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Summary */}
            <aside className="h-fit border border-[#DFD6C5] bg-[#EEE7D8]/55 p-6 sm:p-8">
              <h2 className="font-serif text-2xl text-[#073D35]">Order Summary</h2>
              <ul className="mt-5 divide-y divide-[#DFD6C5] text-sm">
                {cart.map((item) => {
                  const p = products.find((prod) => prod.id === item.productId);
                  if (!p) return null;
                  return (
                    <li
                      key={`${item.productId}-${item.variant}`}
                      className="flex items-center gap-3 py-3"
                    >
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        className="h-14 w-12 shrink-0 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-[#24231F]">{p.name}</p>
                        <p className="text-xs text-[#81786B]">
                          Qty: {item.quantity} &bull; {item.variant}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-[#073D35]">
                        {formatINR(p.price * item.quantity)}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-4 space-y-2 border-t border-[#DFD6C5] pt-4 text-sm">
                <div className="flex justify-between text-[#81786B]">
                  <span>Subtotal</span>
                  <span className="text-[#24231F]">{formatINR(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between text-[#81786B]">
                  <span>Delivery Estimate</span>
                  <span className="text-[#24231F]">
                    {cartDelivery === 0 ? "Complimentary" : formatINR(cartDelivery)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 text-lg font-medium text-[#073D35]">
                  <span>Total</span>
                  <span>{formatINR(cartTotal)}</span>
                </div>
              </div>

              {error && (
                <p className="mt-4 border border-red-300 bg-red-50 p-3 text-xs text-red-800">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 flex w-full items-center justify-center gap-2 bg-[#073D35] py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#F8F5EE] transition hover:bg-[#102A25] disabled:opacity-60"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>
                  {submitting
                    ? "Opening Payment..."
                    : paymentMethod === "Cash on Delivery (Demo)"
                    ? "Place COD Order"
                    : "Proceed to Razorpay Payment"}
                </span>
              </button>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
