import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="bg-[#F8F5EE] text-[#24231F]">
      {/* Hero Banner */}
      <section className="bg-[#102A25] py-20 text-center text-[#F8F5EE]">
        <div className="mx-auto mb-6 h-24 w-24 overflow-hidden rounded-full border border-[#C5A15B]/60 bg-[#073D35] shadow-lg">
          <img
            src="/images/velora-logo.jpg"
            alt="Velora Aabarna original emblem"
            className="h-full w-full object-cover"
          />
        </div>
        <p className="text-[11px] uppercase tracking-[0.3em] text-[#DCC082]">About Velora Aabarna</p>
        <h1 className="mt-3 font-serif text-4xl font-light sm:text-5xl">
          The Art of Timeless Adornment
        </h1>
        <p className="mx-auto mt-4 max-w-2xl px-4 text-sm leading-relaxed text-[#EEE7D8]/80">
          Where traditional Indian ornamental heritage meets serene contemporary luxury.
        </p>
      </section>

      {/* Editorial Story 1 */}
      <section className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="aspect-[3/4] overflow-hidden bg-[#EEE7D8]">
          <img
            src="/images/about-editorial.jpg"
            alt="Antique gold jewellery with peacock feather on emerald silk"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="max-w-xl">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E7E3E]">Brand Philosophy</p>
          <h2 className="mt-2 font-serif text-3xl font-light text-[#073D35] sm:text-4xl">
            Grace Rooted in Tradition
          </h2>
          <div className="my-5 h-[1px] w-16 bg-[#C5A15B]" />
          <p className="text-sm leading-relaxed text-[#24231F]/80 sm:text-base">
            Velora Aabarna is envisioned as an editorial celebration of Indian adornment — inspired
            by sculptural silhouettes, deep emerald tones, peacock-feather poise, and warm
            antique-gold artistry.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-[#81786B]">
            Each collection is thoughtfully curated to balance heritage craftsmanship motifs with
            effortless comfort and enduring beauty.
          </p>
        </div>
      </section>

      {/* Editorial Story 2 */}
      <section className="border-y border-[#DFD6C5] bg-[#EEE7D8]/50 py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="order-2 max-w-xl lg:order-1">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E7E3E]">
              Styling Direction
            </p>
            <h2 className="mt-2 font-serif text-3xl font-light text-[#073D35] sm:text-4xl">
              From Ceremonial to Everyday
            </h2>
            <div className="my-5 h-[1px] w-16 bg-[#C5A15B]" />
            <p className="text-sm leading-relaxed text-[#24231F]/80 sm:text-base">
              Whether layering a statement choker with a bridal silk drape or wearing delicate
              pearl drops with a contemporary ensemble, every collection edit is composed for
              timeless wearability and quiet confidence.
            </p>
            <Link
              href="/collections"
              className="mt-8 inline-flex items-center gap-2 bg-[#073D35] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#F8F5EE] hover:bg-[#102A25]"
            >
              <span>Explore Collections</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="order-1 aspect-[3/4] overflow-hidden bg-[#EEE7D8] lg:order-2">
            <img
              src="/images/collection-everyday.jpg"
              alt="Contemporary Indian gold chains and pearl drop earrings"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
