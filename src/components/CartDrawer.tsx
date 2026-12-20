"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";

export default function CartDrawer() {
  const {
    isCartOpen,
    setCartOpen,
    cart,
    products,
    cartSubtotal,
    cartDelivery,
    cartTotal,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#04211c]/60 backdrop-blur-[2px] transition-opacity"
        onClick={() => setCartOpen(false)}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#F8F5EE] text-[#24231F] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#DFD6C5] px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#073D35]" strokeWidth={1.6} />
            <h2 className="font-serif text-2xl font-medium tracking-[0.06em] text-[#073D35]">
              Your Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close shopping bag"
            className="p-1.5 text-[#81786B] transition hover:text-[#24231F]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#EEE7D8] text-[#073D35]">
                <ShoppingBag className="h-7 w-7" strokeWidth={1.4} />
              </div>
              <p className="font-serif text-xl text-[#24231F]">Your bag is empty</p>
              <p className="mt-2 max-w-xs text-sm text-[#81786B]">
                Explore our heritage-inspired necklace sets, peacock jhumkas, and bridal edits.
              </p>
              <Link
                href="/shop"
                onClick={() => setCartOpen(false)}
                className="mt-6 bg-[#073D35] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#F8F5EE] transition hover:bg-[#102A25]"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <ul className="space-y-5">
              {cart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                return (
                  <li
                    key={`${item.productId}-${item.variant}`}
                    className="flex gap-4 border-b border-[#EEE7D8] pb-5"
                  >
                    <Link
                      href={`/products/${product.id}`}
                      onClick={() => setCartOpen(false)}
                      className="h-24 w-20 shrink-0 overflow-hidden bg-[#EEE7D8]"
                    >
                      <img
                        src={product.images[0] || "/images/prod-necklace-1.jpg"}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/products/${product.id}`}
                            onClick={() => setCartOpen(false)}
                            className="font-serif text-base font-medium leading-snug text-[#24231F] hover:text-[#073D35]"
                          >
                            {product.name}
                          </Link>
                          <p className="mt-0.5 text-[11px] text-[#81786B]">{item.variant}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.variant)}
                          aria-label={`Remove ${product.name}`}
                          className="p-1 text-[#81786B] transition hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="flex items-center border border-[#DFD6C5]">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.productId, item.variant, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="flex h-7 w-7 items-center justify-center text-[#24231F] hover:bg-[#EEE7D8]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-8 text-center text-xs font-medium">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.productId, item.variant, item.quantity + 1)
                            }
                            disabled={item.quantity >= product.stock}
                            aria-label="Increase quantity"
                            className="flex h-7 w-7 items-center justify-center text-[#24231F] hover:bg-[#EEE7D8] disabled:opacity-40"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <p className="text-sm font-medium text-[#073D35]">
                          {formatINR(product.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Totals */}
        {cart.length > 0 && (
          <div className="border-t border-[#DFD6C5] bg-[#EEE7D8]/60 px-6 py-5">
            <div className="space-y-2 text-sm">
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
              {cartSubtotal > 0 && cartSubtotal < 5000 && (
                <p className="text-[11px] text-[#9E7E3E]">
                  Add {formatINR(5000 - cartSubtotal)} more for complimentary shipping.
                </p>
              )}
              <div className="flex justify-between border-t border-[#DFD6C5] pt-3 text-base font-medium text-[#073D35]">
                <span>Estimated Total</span>
                <span>{formatINR(cartTotal)}</span>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              <Link
                href="/checkout"
                onClick={() => setCartOpen(false)}
                className="block w-full bg-[#073D35] py-3.5 text-center text-xs font-medium uppercase tracking-[0.18em] text-[#F8F5EE] transition hover:bg-[#102A25]"
              >
                Proceed to Checkout
              </Link>
              <Link
                href="/cart"
                onClick={() => setCartOpen(false)}
                className="block w-full border border-[#073D35]/30 py-3 text-center text-xs font-medium uppercase tracking-[0.18em] text-[#073D35] transition hover:border-[#073D35]"
              >
                View Full Bag
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
