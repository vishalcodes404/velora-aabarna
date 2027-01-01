"use client";

import Link from "next/link";
import { Eye, Heart, ShoppingBag } from "lucide-react";
import type { Product } from "@/types/store";
import { formatINR } from "@/lib/format";
import { useStore } from "@/context/StoreContext";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, toggleWishlist, isInWishlist, setQuickViewProduct, navigateToProduct, isHydrated } = useStore();
  const wishlisted = isHydrated ? isInWishlist(product.id) : false;
  const outOfStock = product.stock <= 0;
  const discount =
    product.previousPrice && product.previousPrice > product.price
      ? Math.round(((product.previousPrice - product.price) / product.previousPrice) * 100)
      : null;

  const productPath = `/products/${encodeURIComponent(product.slug || product.id)}`;

  const handleOpenProduct = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigateToProduct(product.slug || product.id);
  };

  return (
    <article className="group flex flex-col bg-[#F8F5EE]">
      {/* Image Frame */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#EEE7D8]">
        <Link href={productPath} onClick={handleOpenProduct} className="block h-full w-full">
          <img
            src={product.images[0] || "/images/prod-necklace-1.jpg"}
            alt={`${product.name} — ${product.category} by Velora Aabarna`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {product.isNewArrival && (
            <span className="bg-[#073D35] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#F8F5EE]">
              New
            </span>
          )}
          {product.isBestseller && !product.isNewArrival && (
            <span className="bg-[#C5A15B] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#102A25]">
              Bestseller
            </span>
          )}
          {outOfStock && (
            <span className="bg-[#24231F]/85 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#F8F5EE]">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#F8F5EE]/92 backdrop-blur-sm transition hover:scale-105 ${
            wishlisted ? "text-[#073D35]" : "text-[#24231F] hover:text-[#073D35]"
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-[#073D35]" : ""}`} strokeWidth={1.6} />
        </button>

        {/* Quick Actions Overlay (Desktop hover) */}
        <div className="absolute inset-x-0 bottom-0 flex translate-y-2 gap-1.5 bg-gradient-to-t from-[#102A25]/80 via-[#102A25]/40 to-transparent p-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            className="flex flex-1 items-center justify-center gap-1.5 bg-[#F8F5EE] px-2.5 py-2.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#24231F] transition hover:bg-[#EEE7D8]"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Quick View</span>
          </button>
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product.id)}
            className="flex flex-1 items-center justify-center gap-1.5 bg-[#073D35] px-2.5 py-2.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#F8F5EE] transition hover:bg-[#C5A15B] hover:text-[#102A25] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>{outOfStock ? "Sold Out" : "Add"}</span>
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="flex flex-1 flex-col pt-3.5">
        <p className="text-[10px] uppercase tracking-[0.18em] text-[#81786B]">
          {product.category}
        </p>
        <Link
          href={productPath}
          onClick={handleOpenProduct}
          className="mt-1 font-serif text-lg font-medium leading-snug text-[#24231F] transition hover:text-[#073D35]"
        >
          {product.name}
        </Link>
        <div className="mt-auto flex items-baseline gap-2.5 pt-2">
          <span className="text-sm font-medium text-[#073D35]">
            {formatINR(product.price)}
          </span>
          {product.previousPrice && product.previousPrice > product.price && (
            <>
              <span className="text-xs text-[#81786B] line-through">
                {formatINR(product.previousPrice)}
              </span>
              {discount && (
                <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#9E7E3E]">
                  {discount}% off
                </span>
              )}
            </>
          )}
        </div>

        {/* Compact Mobile Add Button */}
        <button
          type="button"
          disabled={outOfStock}
          onClick={() => addToCart(product.id)}
          className="mt-3 flex w-full items-center justify-center gap-1.5 border border-[#073D35]/25 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#073D35] transition hover:bg-[#073D35] hover:text-[#F8F5EE] disabled:opacity-50 sm:hidden"
        >
          <ShoppingBag className="h-3 w-3" />
          <span>{outOfStock ? "Sold Out" : "Add to Bag"}</span>
        </button>
      </div>
    </article>
  );
}
