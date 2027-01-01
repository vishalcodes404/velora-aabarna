import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Meet the founders of Velora Aabarna — Suganya Kaleeshwaran & Anitha Somasundaram. Traditional Indian imitation jewellery curated from Coimbatore.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Us | Velora Aabarna",
    description:
      "Velora Aabarna is an online imitation jewellery brand founded by Suganya Kaleeshwaran & Anitha Somasundaram.",
    url: "/about",
    type: "website",
  },
};

const FOUNDERS = [
  {
    name: "Suganya",
    role: "Founder",
    image: "/images/founder-suganya.jpg",
  },
  {
    name: "Anitha Somasundaram",
    role: "Founder",
    image: "/images/founder-anitha.jpg",
  },
];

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
          Where traditional Indian ornamental heritage meets serene contemporary elegance.
        </p>
      </section>

      {/* Founders Section */}
      <section className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#9E7E3E]">Our Founders</p>
        <h2 className="mt-2 font-serif text-3xl font-light text-[#073D35] sm:text-4xl">
          Meet the Visionaries
        </h2>
        <div className="mx-auto my-5 h-[1px] w-16 bg-[#C5A15B]" />

        <div className="mt-12 grid grid-cols-1 gap-12 sm:grid-cols-2 sm:gap-16">
          {FOUNDERS.map((founder) => (
            <div key={founder.name} className="flex flex-col items-center">
              <div className="h-56 w-56 overflow-hidden rounded-full border-4 border-[#C5A15B]/75 bg-[#EEE7D8] shadow-xl sm:h-64 sm:w-64">
                <img
                  src={founder.image}
                  alt={founder.name}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <h3 className="mt-6 font-serif text-2xl font-medium text-[#073D35] sm:text-3xl">
                {founder.name}
              </h3>
              <p className="mt-1 text-xs uppercase tracking-[0.22em] text-[#9E7E3E]">
                {founder.role}
              </p>
            </div>
          ))}
        </div>

        {/* About Us Paragraph */}
        <div className="mx-auto mt-16 max-w-2xl border-t border-[#DFD6C5] pt-12">
          <p className="font-serif text-lg leading-relaxed text-[#24231F] sm:text-xl">
            Velora Aabarna is an online imitation jewellery brand founded by Suganya Kaleeshwaran
            &amp; Anitha Somasundaram. All products, photos, and content on this website belong to
            Velora Aabarna.
          </p>
          <Link
            href="/shop"
            className="mt-8 inline-flex items-center gap-2 bg-[#073D35] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#F8F5EE] transition hover:bg-[#102A25]"
          >
            <span>Explore Jewellery</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
