"use client";

import Link from "next/link";
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";

export default function CartPage() {
  const {
    cart,
    products,
    cartSubtotal,
    cartDelivery,
    cartTotal,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  return (
    <div className="min-h-[75vh] bg-[#F8F5EE]">
      <div className="border-b border-[#DFD6C5] bg-[#102A25] py-12 text-center text-[#F8F5EE]">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#DCC082]">Velora Aabarna</p>
        <h1 className="mt-2 font-serif text-4xl font-light">Shopping Bag</h1>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {cart.length === 0 ? (
          <div className="mx-auto max-w-md border border-[#DFD6C5] bg-[#EEE7D8]/40 px-6 py-16 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-[#073D35]/60" strokeWidth={1.3} />
            <h2 className="mt-4 font-serif text-2xl text-[#073D35]">Your shopping bag is empty</h2>
            <p className="mt-2 text-sm text-[#81786B]">
              Discover handcrafted-style temple necklaces, bridal sets, and delicate jhumkas.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-block bg-[#073D35] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#F8F5EE] hover:bg-[#102A25]"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
            {/* Items Table */}
            <div className="lg:col-span-2">
              <div className="divide-y divide-[#DFD6C5] border-y border-[#DFD6C5]">
                {cart.map((item) => {
                  const product = products.find((p) => p.id === item.productId);
                  if (!product) return null;
                  return (
                    <div
                      key={`${item.productId}-${item.variant}`}
                      className="flex flex-col gap-5 py-6 sm:flex-row sm:items-center"
                    >
                      <Link
                        href={`/products/${product.id}`}
                        className="h-28 w-24 shrink-0 overflow-hidden bg-[#EEE7D8]"
                      >
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="flex-1">
                        <p className="text-[10px] uppercase tracking-[0.16em] text-[#81786B]">
                          {product.category}
                        </p>
                        <Link
                          href={`/products/${product.id}`}
                          className="mt-0.5 block font-serif text-xl text-[#073D35] hover:underline"
                        >
                          {product.name}
                        </Link>
                        <p className="mt-1 text-xs text-[#81786B]">{item.variant}</p>
                        <p className="mt-2 text-sm text-[#24231F]">
                          {formatINR(product.price)} each
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-6 sm:flex-col sm:items-end">
                        <div className="flex items-center border border-[#DFD6C5]">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.productId, item.variant, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="flex h-9 w-9 items-center justify-center hover:bg-[#EEE7D8]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-10 text-center text-sm font-medium">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.productId, item.variant, item.quantity + 1)
                            }
                            disabled={item.quantity >= product.stock}
                            aria-label="Increase quantity"
                            className="flex h-9 w-9 items-center justify-center hover:bg-[#EEE7D8] disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-4">
                          <span className="text-base font-medium text-[#073D35]">
                            {formatINR(product.price * item.quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId, item.variant)}
                            aria-label="Remove item"
                            className="text-[#81786B] hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <Link
                href="/shop"
                className="mt-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#073D35] hover:text-[#9E7E3E]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Continue Shopping</span>
              </Link>
            </div>

            {/* Summary Card */}
            <aside className="h-fit border border-[#DFD6C5] bg-[#EEE7D8]/55 p-6 sm:p-8">
              <h2 className="font-serif text-2xl text-[#073D35]">Order Summary</h2>
              <div className="mt-6 space-y-3 text-sm">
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
                {cartSubtotal < 5000 && (
                  <p className="text-xs text-[#9E7E3E]">
                    Complimentary shipping on orders of ₹5,000 and above.
                  </p>
                )}
                <div className="flex justify-between border-t border-[#DFD6C5] pt-4 text-lg font-medium text-[#073D35]">
                  <span>Total</span>
                  <span>{formatINR(cartTotal)}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="mt-8 block w-full bg-[#073D35] py-3.5 text-center text-xs font-medium uppercase tracking-[0.2em] text-[#F8F5EE] transition hover:bg-[#102A25]"
              >
                Proceed to Checkout
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
