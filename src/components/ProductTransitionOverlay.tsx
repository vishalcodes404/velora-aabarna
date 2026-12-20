"use client";

import { useStore } from "@/context/StoreContext";

export default function ProductTransitionOverlay() {
  const { isProductLoading } = useStore();

  if (!isProductLoading) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading jewellery details"
      className="fixed inset-0 z-[95] flex flex-col items-center justify-center bg-[#04211c]/20 backdrop-blur-[3px] transition-opacity duration-300"
    >
      <div className="relative flex h-24 w-24 items-center justify-center">
        {/* Rotating antique-gold ring */}
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-[#C5A15B]/30 border-t-[#C5A15B]" />
        <div className="h-18 w-18 overflow-hidden rounded-full border border-[#C5A15B]/70 bg-[#073D35] shadow-xl">
          <img
            src="/images/velora-logo.jpg"
            alt="Velora Aabarna"
            className="h-full w-full object-cover"
          />
        </div>
      </div>
      <p className="mt-4 font-serif text-2xl tracking-[0.24em] text-[#F8F5EE] drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
        VELORA AABARNA
      </p>
      <p className="mt-1.5 text-[10px] uppercase tracking-[0.3em] text-[#DCC082] drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)]">
        Curating Piece Details...
      </p>
    </div>
  );
}
