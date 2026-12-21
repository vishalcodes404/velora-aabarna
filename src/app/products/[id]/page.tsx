"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";
import ProductCard from "@/components/ProductCard";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const {
    products,
    addToCart,
    toggleWishlist,
    isInWishlist,
    isHydrated,
    currentCustomer,
    openLoginPrompt,
  } = useStore();

  const productId = typeof params.id === "string" ? params.id : "";
  const product = useMemo(
    () => products.find((p) => p.id === productId || p.slug === productId),
    [products, productId]
  );

  const [activeImage, setActiveImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<
    "specs" | "care" | "shipping" | "return" | "privacy" | "terms" | null
  >("specs");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!lightboxOpen) {
      setZoomScale(1);
      setPan({ x: 0, y: 0 });
    }
  }, [lightboxOpen, activeImage]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen]);

  useEffect(() => {
    if (product) {
      setActiveImage(0);
      setSelectedVariant(product.variants[0] || "Standard");
      setQuantity(1);
    }
  }, [product]);

  if (!product) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-[#F8F5EE] px-4 text-center">
        <h1 className="font-serif text-3xl text-[#073D35]">Piece not found</h1>
        <p className="mt-2 text-sm text-[#81786B]">
          This jewellery piece is currently unavailable.
        </p>
        <Link
          href="/shop"
          className="mt-6 bg-[#073D35] px-6 py-3 text-xs uppercase tracking-[0.18em] text-[#F8F5EE]"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const wishlisted = isHydrated ? isInWishlist(product.id) : false;
  const outOfStock = product.stock <= 0;
  const related = products
    .filter((p) => p.published && p.id !== product.id && p.category === product.category)
    .slice(0, 4);

  return (
    <div className="bg-[#F8F5EE]">
      {/* Breadcrumb */}
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#81786B] transition hover:text-[#073D35]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Jewellery</span>
        </Link>
      </div>

      {/* Main Product Section */}
      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        {/* Gallery */}
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Tap to zoom product image"
            className="group relative block aspect-[3/4] w-full cursor-zoom-in overflow-hidden bg-[#EEE7D8] text-left"
          >
            <img
              src={product.images[activeImage] || product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#04211c]/70 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[#F8F5EE] backdrop-blur-sm">
              <ZoomIn className="h-3.5 w-3.5" />
              <span>Tap to Zoom</span>
            </span>
          </button>
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`h-24 w-20 shrink-0 overflow-hidden border-2 transition ${
                    activeImage === i
                      ? "border-[#073D35]"
                      : "border-transparent opacity-65 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt={`${product.name} view ${i + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#9E7E3E]">
            {product.category} &bull; {product.collection}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal leading-tight text-[#073D35] sm:text-5xl">
            {product.name}
          </h1>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-2xl font-medium text-[#24231F]">
              {formatINR(product.price)}
            </span>
            {product.previousPrice && product.previousPrice > product.price && (
              <span className="text-base text-[#81786B] line-through">
                {formatINR(product.previousPrice)}
              </span>
            )}
          </div>

          <p className="mt-6 text-sm leading-relaxed text-[#24231F]/80 sm:text-base">
            {product.description}
          </p>

          <p className="mt-4 text-xs font-medium text-[#073D35]">
            {outOfStock
              ? "Out of Stock"
              : product.stock <= 5
              ? `Only ${product.stock} left in stock`
              : `In Stock (${product.stock} available)`}
          </p>

          {/* Variant Selector */}
          {product.variants.length > 0 && (
            <div className="mt-8">
              <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#24231F]">
                Finish / Variant
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((variant) => (
                  <button
                    key={variant}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    className={`border px-4 py-2.5 text-xs transition ${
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

          {/* Quantity & Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="flex items-center border border-[#DFD6C5]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-12 w-11 items-center justify-center text-[#24231F] hover:bg-[#EEE7D8]"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-10 text-center text-sm font-medium">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                disabled={outOfStock}
                aria-label="Increase quantity"
                className="flex h-12 w-11 items-center justify-center text-[#24231F] hover:bg-[#EEE7D8] disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product.id, selectedVariant, quantity, true)}
              className="flex h-12 flex-1 items-center justify-center gap-2 bg-[#073D35] px-6 text-xs font-medium uppercase tracking-[0.2em] text-[#F8F5EE] transition hover:bg-[#102A25] disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>{outOfStock ? "Out of Stock" : "Add to Bag"}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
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
            disabled={outOfStock}
            onClick={() => {
              if (!currentCustomer) {
                openLoginPrompt("Please sign in to place an order.");
                return;
              }
              addToCart(product.id, selectedVariant, quantity, false);
              router.push("/checkout");
            }}
            className="mt-3 h-12 w-full border border-[#C5A15B] bg-[#C5A15B]/15 text-xs font-medium uppercase tracking-[0.2em] text-[#073D35] transition hover:bg-[#C5A15B] hover:text-[#102A25] disabled:opacity-50"
          >
            Buy Now
          </button>

          {/* Specifications & Care Accordions */}
          <div className="mt-10 divide-y divide-[#DFD6C5] border-y border-[#DFD6C5]">
            <div>
              <button
                type="button"
                onClick={() => setOpenAccordion(openAccordion === "specs" ? null : "specs")}
                className="flex w-full items-center justify-between py-4 text-left text-xs font-medium uppercase tracking-[0.18em] text-[#073D35]"
              >
                <span>Product Specifications</span>
                {openAccordion === "specs" ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
              {openAccordion === "specs" && (
                <dl className="grid grid-cols-1 gap-3 pb-5 text-sm sm:grid-cols-2">
                  {product.specs.map((spec) => (
                    <div key={spec.label} className="bg-[#EEE7D8]/50 px-4 py-3">
                      <dt className="text-[10px] uppercase tracking-[0.16em] text-[#81786B]">
                        {spec.label}
                      </dt>
                      <dd className="mt-1 text-[#24231F]">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() => setOpenAccordion(openAccordion === "care" ? null : "care")}
                className="flex w-full items-center justify-between py-4 text-left text-xs font-medium uppercase tracking-[0.18em] text-[#073D35]"
              >
                <span>Care Instructions</span>
                {openAccordion === "care" ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
              {openAccordion === "care" && (
                <ul className="list-disc space-y-2 pb-5 pl-5 text-sm text-[#81786B]">
                  {product.careInstructions.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              )}
            </div>

            {[
              {
                key: "shipping" as const,
                title: "Shipping Policy",
                lines: [
                  "Complimentary shipping is available on all orders of ₹5,000 and above; a standard ₹199 fee applies to orders below ₹5,000.",
                  "Orders are carefully packed in protective keepsake packaging and dispatched within 2–3 business days across India.",
                  "Tracking details are shared directly to your registered email and mobile number once dispatched.",
                ],
              },
              {
                key: "return" as const,
                title: "Return Policy",
                lines: [
                  "Each Velora Aabarna piece undergoes thorough quality checks prior to dispatch.",
                  "In the rare event of transit damage or an incorrect item received, notify our concierge within 48 hours of delivery with an unboxing video for a smooth replacement.",
                  "Returned items must be unused, unworn, and in their original packaging with tags intact.",
                ],
              },
              {
                key: "privacy" as const,
                title: "Privacy Policy",
                lines: [
                  "Velora Aabarna respects your privacy and protects your personal information.",
                  "Details shared during checkout, account registration, or enquiries are used solely to process orders and enhance your shopping experience.",
                  "We never sell or rent customer personal data to third parties.",
                ],
              },
              {
                key: "terms" as const,
                title: "Terms & Conditions",
                lines: [
                  "By placing an order with Velora Aabarna, you agree to our boutique terms and policies.",
                  "All jewellery imagery, designs, and brand assets are the property of Velora Aabarna.",
                  "Prices are listed in Indian Rupees (INR) and are subject to updates without prior notice.",
                ],
              },
            ].map((policy) => (
              <div key={policy.key}>
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion(openAccordion === policy.key ? null : policy.key)
                  }
                  className="flex w-full items-center justify-between py-4 text-left text-xs font-medium uppercase tracking-[0.18em] text-[#073D35]"
                >
                  <span>{policy.title}</span>
                  {openAccordion === policy.key ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
                {openAccordion === policy.key && (
                  <ul className="list-disc space-y-2 pb-5 pl-5 text-sm text-[#81786B]">
                    {policy.lines.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="border-t border-[#DFD6C5] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-10 font-serif text-3xl text-[#073D35]">You May Also Adore</h2>
            <div className="grid grid-cols-2 gap-4 sm:gap-7 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Fullscreen Interactive Zoom Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product image viewer"
          className="fixed inset-0 z-[100] flex flex-col bg-[#04211c]/95 text-[#F8F5EE] backdrop-blur-sm"
        >
          {/* Top Controls */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6">
            <p className="truncate font-serif text-lg tracking-wide">{product.name}</p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomScale((s) => Math.max(1, Number((s - 0.5).toFixed(1))))}
                aria-label="Zoom out"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 hover:bg-white/10"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="min-w-[44px] text-center text-xs">{Math.round(zoomScale * 100)}%</span>
              <button
                type="button"
                onClick={() => setZoomScale((s) => Math.min(3.5, Number((s + 0.5).toFixed(1))))}
                aria-label="Zoom in"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 hover:bg-white/10"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoomScale(1);
                  setPan({ x: 0, y: 0 });
                }}
                aria-label="Reset zoom"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 hover:bg-white/10"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close image viewer"
                className="ml-2 flex h-9 w-9 items-center justify-center rounded-full bg-[#C5A15B] text-[#102A25] hover:bg-[#DCC082]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Interactive Zoom Canvas */}
          <div
            className={`relative flex flex-1 items-center justify-center overflow-hidden p-4 ${
              zoomScale > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"
            }`}
            onDoubleClick={() => {
              if (zoomScale > 1) {
                setZoomScale(1);
                setPan({ x: 0, y: 0 });
              } else {
                setZoomScale(2);
              }
            }}
            onPointerDown={(e) => {
              if (zoomScale <= 1) return;
              setDragging(true);
              setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
            }}
            onPointerMove={(e) => {
              if (!dragging || zoomScale <= 1) return;
              setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
            }}
            onPointerUp={() => setDragging(false)}
            onPointerLeave={() => setDragging(false)}
          >
            <img
              src={product.images[activeImage] || product.images[0]}
              alt={product.name}
              draggable={false}
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoomScale})`,
                transition: dragging ? "none" : "transform 0.2s ease-out",
              }}
              className="max-h-full max-w-full select-none object-contain"
            />
          </div>

          {/* Thumbnail Switcher */}
          {product.images.length > 1 && (
            <div className="flex justify-center gap-3 border-t border-white/10 p-3">
              {product.images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`h-16 w-14 overflow-hidden border-2 transition ${
                    activeImage === i ? "border-[#C5A15B]" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
