"use client";

import Link from "next/link";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";

export default function WishlistPage() {
  const { wishlist, products, currentCustomer, toggleWishlist, moveWishlistToCart } = useStore();

  if (!currentCustomer) {
    return (
      <div className="min-h-[75vh] bg-[#F8F5EE]">
        <div className="border-b border-[#DFD6C5] bg-[#102A25] py-12 text-center text-[#F8F5EE]">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#DCC082]">Saved Pieces</p>
          <h1 className="mt-2 font-serif text-4xl font-light">Your Wishlist</h1>
        </div>
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <div className="border border-[#DFD6C5] bg-[#EEE7D8]/45 px-6 py-14">
            <Heart className="mx-auto h-10 w-10 text-[#073D35]/50" strokeWidth={1.3} />
            <h2 className="mt-4 font-serif text-2xl text-[#073D35]">Sign In to View Wishlist</h2>
            <p className="mt-2 text-sm text-[#81786B]">
              Please sign in to save and access your personal jewellery wishlist.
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

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="min-h-[75vh] bg-[#F8F5EE]">
      <div className="border-b border-[#DFD6C5] bg-[#102A25] py-12 text-center text-[#F8F5EE]">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#DCC082]">Saved Pieces</p>
        <h1 className="mt-2 font-serif text-4xl font-light">Your Wishlist</h1>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {savedProducts.length === 0 ? (
          <div className="mx-auto max-w-md border border-[#DFD6C5] bg-[#EEE7D8]/40 px-6 py-16 text-center">
            <Heart className="mx-auto h-10 w-10 text-[#073D35]/50" strokeWidth={1.3} />
            <h2 className="mt-4 font-serif text-2xl text-[#073D35]">No saved pieces yet</h2>
            <p className="mt-2 text-sm text-[#81786B]">
              Tap the heart icon on any jewellery piece to save it here for later.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-block bg-[#073D35] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#F8F5EE] hover:bg-[#102A25]"
            >
              Explore Jewellery
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-7 lg:grid-cols-4">
            {savedProducts.map((product) => (
              <div key={product.id} className="flex flex-col border border-[#DFD6C5] bg-[#F8F5EE]">
                <Link
                  href={`/products/${product.id}`}
                  className="aspect-[3/4] overflow-hidden bg-[#EEE7D8]"
                >
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </Link>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#81786B]">
                    {product.category}
                  </p>
                  <Link
                    href={`/products/${product.id}`}
                    className="mt-1 font-serif text-lg text-[#073D35] hover:underline"
                  >
                    {product.name}
                  </Link>
                  <p className="mt-2 text-sm font-medium text-[#24231F]">
                    {formatINR(product.price)}
                  </p>

                  <div className="mt-auto flex gap-2 pt-4">
                    <button
                      type="button"
                      disabled={product.stock <= 0}
                      onClick={() => moveWishlistToCart(product.id)}
                      className="flex flex-1 items-center justify-center gap-1.5 bg-[#073D35] py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#F8F5EE] transition hover:bg-[#102A25] disabled:opacity-50"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>{product.stock <= 0 ? "Sold Out" : "Move to Bag"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="flex h-9 w-9 items-center justify-center border border-[#DFD6C5] text-[#81786B] hover:border-red-300 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
