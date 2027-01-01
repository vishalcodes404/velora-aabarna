"use client";

import { useEffect, useState } from "react";
import { Heart, ShoppingBag, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";

export default function QuickViewModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    toggleWishlist,
    isInWishlist,
    navigateToProduct,
  } = useStore();
  const [selectedVariant, setSelectedVariant] = useState("");
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedVariant(quickViewProduct.variants[0] || "Standard");
      setActiveImage(0);
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const wishlisted = isInWishlist(quickViewProduct.id);
  const outOfStock = quickViewProduct.stock <= 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view: ${quickViewProduct.name}`}
    >
      <div
        className="absolute inset-0 bg-[#04211c]/65 backdrop-blur-[2px]"
        onClick={() => setQuickViewProduct(null)}
      />

      <div className="relative z-10 grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto bg-[#F8F5EE] shadow-2xl md:grid-cols-2">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#F8F5EE]/90 text-[#24231F] shadow-sm transition hover:bg-[#073D35] hover:text-[#F8F5EE]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Image Gallery */}
        <div className="bg-[#EEE7D8]">
          <div className="aspect-[3/4] w-full overflow-hidden">
            <img
              src={quickViewProduct.images[activeImage] || quickViewProduct.images[0]}
              alt={quickViewProduct.name}
              className="h-full w-full object-cover"
            />
          </div>
          {quickViewProduct.images.length > 1 && (
            <div className="flex gap-2 p-3">
              {quickViewProduct.images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`h-14 w-12 overflow-hidden border transition ${
                    activeImage === i ? "border-[#073D35]" : "border-transparent opacity-70"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${quickViewProduct.name} view ${i + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col p-6 sm:p-8">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#9E7E3E]">
            {quickViewProduct.category} &bull; {quickViewProduct.collection}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium leading-tight text-[#073D35]">
            {quickViewProduct.name}
          </h2>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-xl font-medium text-[#24231F]">
              {formatINR(quickViewProduct.price)}
            </span>
            {quickViewProduct.previousPrice &&
              quickViewProduct.previousPrice > quickViewProduct.price && (
                <span className="text-sm text-[#81786B] line-through">
                  {formatINR(quickViewProduct.previousPrice)}
                </span>
              )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#81786B]">
            {quickViewProduct.shortDescription}
          </p>

          <p className="mt-3 text-xs font-medium text-[#073D35]">
            {outOfStock
              ? "Currently out of stock"
              : `${quickViewProduct.stock} available in stock`}
          </p>

          {quickViewProduct.variants.length > 0 && (
            <div className="mt-6">
              <p className="mb-2 text-[11px] uppercase tracking-[0.16em] text-[#24231F]">
                Select Variant
              </p>
              <div className="flex flex-wrap gap-2">
                {quickViewProduct.variants.map((variant) => (
                  <button
                    key={variant}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    className={`border px-3.5 py-2 text-xs transition ${
                      selectedVariant === variant
                        ? "border-[#073D35] bg-[#073D35] text-[#F8F5EE]"
                        : "border-[#DFD6C5] bg-transparent text-[#24231F] hover:border-[#073D35]"
                    }`}
                  >
                    {variant}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-auto space-y-3 pt-8">
            <div className="flex gap-2.5">
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => {
                  addToCart(quickViewProduct.id, selectedVariant, 1, true);
                  setQuickViewProduct(null);
                }}
                className="flex flex-1 items-center justify-center gap-2 bg-[#073D35] py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#F8F5EE] transition hover:bg-[#102A25] disabled:opacity-50"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>{outOfStock ? "Sold Out" : "Add to Bag"}</span>
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(quickViewProduct.id)}
                aria-label="Toggle wishlist"
                className={`flex h-12 w-12 items-center justify-center border transition ${
                  wishlisted
                    ? "border-[#073D35] bg-[#073D35]/10 text-[#073D35]"
                    : "border-[#DFD6C5] text-[#24231F] hover:border-[#073D35]"
                }`}
              >
                <Heart className={`h-4 w-4 ${wishlisted ? "fill-[#073D35]" : ""}`} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                const pid = quickViewProduct.id;
                setQuickViewProduct(null);
                navigateToProduct(pid);
              }}
              className="block w-full border border-[#073D35]/25 py-3 text-center text-xs font-medium uppercase tracking-[0.18em] text-[#073D35] transition hover:border-[#073D35]"
            >
              View Full Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
