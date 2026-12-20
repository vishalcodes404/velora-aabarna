"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function CollectionsPage() {
  const { collections } = useStore();

  return (
    <div className="bg-[#F8F5EE]">
      <div className="bg-[#102A25] py-16 text-center text-[#F8F5EE]">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#DCC082]">
          Curated Edits
        </p>
        <h1 className="mt-2 font-serif text-4xl font-light sm:text-5xl">
          Signature Collections
        </h1>
        <p className="mx-auto mt-3 max-w-xl px-4 text-sm text-[#EEE7D8]/80">
          Distinctive expressions of Indian elegance — from grand bridal ensembles to everyday poise.
        </p>
      </div>

      <div className="mx-auto max-w-7xl space-y-20 px-4 py-16 sm:px-6 lg:px-8">
        {collections.map((col, idx) => (
          <section
            key={col.id}
            className={`grid grid-cols-1 items-center gap-10 lg:grid-cols-2 ${
              idx % 2 === 1 ? "lg:grid-flow-dense" : ""
            }`}
          >
            <div className={idx % 2 === 1 ? "lg:col-start-2" : ""}>
              <div className="aspect-[3/4] overflow-hidden bg-[#EEE7D8]">
                <img
                  src={col.image}
                  alt={col.title}
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
            </div>
            <div className="max-w-lg">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E7E3E]">
                Collection 0{idx + 1}
              </p>
              <h2 className="mt-2 font-serif text-4xl font-light text-[#073D35] sm:text-5xl">
                {col.title}
              </h2>
              <div className="my-5 h-[1px] w-16 bg-[#C5A15B]" />
              <p className="text-sm leading-relaxed text-[#81786B] sm:text-base">
                {col.subtitle} Explore pieces styled in harmonious emerald, antique gold, and warm
                ivory palettes.
              </p>
              <Link
                href={col.href}
                className="mt-8 inline-flex items-center gap-2 bg-[#073D35] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#F8F5EE] transition hover:bg-[#102A25]"
              >
                <span>Shop {col.title}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
