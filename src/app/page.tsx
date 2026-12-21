"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { InstagramIcon } from "@/components/InstagramIcon";
import { useStore } from "@/context/StoreContext";
import {
  INSTAGRAM_GALLERY,
  SAMPLE_TESTIMONIALS,
} from "@/data/mockData";
import ProductCard from "@/components/ProductCard";

const INSTAGRAM_URL = "https://www.instagram.com/velora.aabarnaofficial/";

export default function HomePage() {
  const { products, categories, collections, heroSlides } = useStore();
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroSlides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  const safeHeroIndex = heroSlides.length > 0 ? heroIndex % heroSlides.length : 0;

  const publishedProducts = products.filter((p) => p.published);
  const bestsellers = [
    ...publishedProducts.filter((p) => p.isBestseller),
    ...publishedProducts.filter((p) => !p.isBestseller),
  ].slice(0, 12);
  const newArrivals = [
    ...publishedProducts.filter((p) => p.isNewArrival),
    ...publishedProducts.filter((p) => !p.isNewArrival),
  ].slice(0, 12);
  const scrollingTestimonials = [...SAMPLE_TESTIMONIALS, ...SAMPLE_TESTIMONIALS];

  return (
    <div className="bg-[#F8F5EE] text-[#24231F]">
      {/* 1. HERO CAMPAIGN — FULL LANDSCAPE ON MOBILE, FULL-BLEED ON DESKTOP */}
      <section
        aria-label="Featured Jewellery Showcase"
        className="relative aspect-[16/9] w-full overflow-hidden bg-[#073D35] sm:aspect-auto sm:h-[78vh] lg:h-[84vh]"
      >
        <div
          className="flex h-full w-full transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${safeHeroIndex * 100}%)` }}
        >
          {heroSlides.map((slide, idx) => (
            <div key={slide.id} className="relative h-full w-full shrink-0 overflow-hidden bg-[#04211c]">
              <img
                src={slide.desktopSrc}
                alt={slide.alt}
                loading="eager"
                decoding="sync"
                className="hidden h-full w-full object-cover object-center md:block"
              />
              <img
                src={slide.mobileSrc || slide.desktopSrc}
                alt={slide.alt}
                loading="eager"
                decoding="sync"
                className="block h-full w-full object-cover object-center md:hidden"
              />
            </div>
          ))}
        </div>

        {/* Bottom-Left Logo + Brand Name + Explore Button (Desktop / Tablet overlay) */}
        <div className="absolute bottom-6 left-5 z-20 hidden flex-col items-start gap-4 sm:bottom-10 sm:left-10 sm:flex">
          <Link
            href="/"
            aria-label="Velora Aabarna"
            className="group flex items-center gap-4"
          >
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-[#C5A15B]/85 bg-[#073D35] shadow-2xl transition-transform duration-300 group-hover:scale-105 sm:h-24 sm:w-24">
              <img
                src="/images/velora-logo.jpg"
                alt="Velora Aabarna Logo"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              <p className="font-serif text-2xl font-medium tracking-[0.22em] text-[#F8F5EE] sm:text-3xl">
                VELORA AABARNA
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.28em] text-[#DCC082] sm:text-xs">
                The Art of Timeless Adornment
              </p>
            </div>
          </Link>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2.5 border border-[#C5A15B] bg-[#04211c]/85 px-7 py-3 text-xs font-medium uppercase tracking-[0.22em] text-[#F8F5EE] backdrop-blur-sm transition hover:bg-[#C5A15B] hover:text-[#102A25]"
          >
            <span>Explore</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Previous / Next Controls */}
        {heroSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setHeroIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
              }
              aria-label="Previous hero image"
              className="absolute left-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#F8F5EE]/35 bg-[#04211c]/45 text-[#F8F5EE] backdrop-blur-sm transition hover:bg-[#073D35] sm:left-6 sm:h-11 sm:w-11"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => setHeroIndex((prev) => (prev + 1) % heroSlides.length)}
              aria-label="Next hero image"
              className="absolute right-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#F8F5EE]/35 bg-[#04211c]/45 text-[#F8F5EE] backdrop-blur-sm transition hover:bg-[#073D35] sm:right-6 sm:h-11 sm:w-11"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            {/* Slide Indicator Dots */}
            <div className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2.5 rounded-full bg-[#04211c]/45 px-3.5 py-2 backdrop-blur-sm sm:flex">
              {heroSlides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setHeroIndex(idx)}
                  aria-label={`View hero slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 ${safeHeroIndex === idx ? "w-7 bg-[#C5A15B]" : "w-2 bg-[#F8F5EE]/60 hover:bg-[#F8F5EE]"
                    }`}
                />
              ))}
            </div>
          </>
        )}
      </section>

      {/* Compact Brand + Explore strip on mobile so hero banner stays completely clean */}
      <div className="flex items-center justify-between border-b border-[#DFD6C5] bg-[#102A25] px-4 py-3.5 text-[#F8F5EE] sm:hidden">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[#C5A15B]/75 bg-[#073D35]">
            <img
              src="/images/velora-logo.jpg"
              alt="Velora Aabarna"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <p className="font-serif text-sm tracking-[0.18em]">VELORA AABARNA</p>
            <p className="text-[9px] uppercase tracking-[0.22em] text-[#DCC082]">
              Timeless Adornment
            </p>
          </div>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 border border-[#C5A15B] bg-[#073D35] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#F8F5EE]"
        >
          <span>Explore</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      {/* 2. NEW ARRIVALS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E7E3E]">
              Latest Additions
            </p>
            <h2 className="mt-2 font-serif text-3xl font-normal text-[#073D35] sm:text-4xl">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/shop?sort=newest"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#073D35] transition hover:text-[#9E7E3E]"
          >
            <span>Explore New In</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-7 lg:grid-cols-4">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 3. SHOP BY CATEGORY */}
      <section className="border-t border-[#DFD6C5] bg-[#EEE7D8]/35 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E7E3E]">
                Curated Silhouettes
              </p>
              <h2 className="mt-2 font-serif text-3xl font-normal tracking-[0.02em] text-[#073D35] sm:text-4xl">
                Shop by Category
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#073D35] transition hover:text-[#9E7E3E]"
            >
              <span>View All Jewellery</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {categories.slice(0, 8).map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="group relative aspect-[3/4] overflow-hidden bg-[#102A25]"
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#04211c]/88 via-[#04211c]/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                  <h3 className="font-serif text-lg font-medium tracking-[0.04em] text-[#F8F5EE] sm:text-xl">
                    {cat.name}
                  </h3>
                  <span className="mt-1 inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.18em] text-[#DCC082] transition-transform duration-300 group-hover:translate-x-1">
                    Explore <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. BESTSELLERS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E7E3E]">
              Most Loved Pieces
            </p>
            <h2 className="mt-2 font-serif text-3xl font-normal text-[#073D35] sm:text-4xl">
              Bestsellers
            </h2>
          </div>
          <Link
            href="/shop?sort=popular"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#073D35] transition hover:text-[#9E7E3E]"
          >
            <span>Shop All Bestsellers</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-7 lg:grid-cols-4">
          {bestsellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. FEATURED COLLECTIONS */}
      <section className="border-y border-[#DFD6C5] bg-[#EEE7D8]/55 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#9E7E3E]">
              Editorial Showcase
            </p>
            <h2 className="mt-2 font-serif text-3xl font-normal text-[#073D35] sm:text-4xl">
              Featured Collections
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {collections.map((col) => (
              <Link
                key={col.id}
                href={col.href}
                className="group relative aspect-[3/4] overflow-hidden bg-[#102A25]"
              >
                <img
                  src={col.image}
                  alt={col.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#04211c]/90 via-[#04211c]/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-7">
                  <div className="mb-3 h-[1px] w-10 bg-[#C5A15B] transition-all duration-300 group-hover:w-16" />
                  <h3 className="font-serif text-2xl font-medium text-[#F8F5EE] sm:text-3xl">
                    {col.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#EEE7D8]/85">
                    {col.subtitle}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#DCC082]">
                    Discover <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. BRAND PHILOSOPHY */}
      <section className="bg-[#073D35] text-[#F8F5EE]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="relative aspect-[3/4] overflow-hidden border border-[#C5A15B]/30 bg-[#102A25]">
            <img
              src="/images/about-editorial.jpg"
              alt="Velora Aabarna heritage styling still life"
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-[#DCC082]">
              <Sparkles className="h-3.5 w-3.5 text-[#C5A15B]" />
              <span>Brand Philosophy</span>
            </div>
            <h2 className="font-serif text-4xl font-light leading-tight text-[#F8F5EE] sm:text-5xl">
              Tradition, Reimagined.
            </h2>
            <div className="my-6 h-[1px] w-20 bg-[#C5A15B]" />
            <p className="text-sm leading-relaxed text-[#EEE7D8]/85 sm:text-base">
              Velora Aabarna celebrates the quiet grace of traditional Indian adornment through a
              contemporary editorial lens. Inspired by ornamental peacock motifs, deep emerald
              hues, and warm antique-gold finishes, our curated showcase honours timeless styling
              made for modern wardrobes.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#EEE7D8]/75">
              Whether styled for grand bridal celebrations or refined everyday moments, each look
              is presented with serene balance and understated poise.
            </p>
            <Link
              href="/about"
              className="mt-8 inline-flex items-center gap-2 border border-[#C5A15B] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#DCC082] transition hover:bg-[#C5A15B] hover:text-[#102A25]"
            >
              <span>Read Our Story</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* PROMOTIONAL CAMPAIGN BANNER */}
      <section className="relative overflow-hidden bg-[#102A25] py-24 text-center text-[#F8F5EE]">
        <img
          src="/images/collection-bridal.jpg"
          alt="Bridal campaign banner"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-[#073D35]/75" />
        <div className="relative z-10 mx-auto max-w-2xl px-4">
          <p className="text-[11px] uppercase tracking-[0.3em] text-[#DCC082]">
            The Bridal Edit
          </p>
          <h2 className="mt-3 font-serif text-3xl font-light sm:text-5xl">
            Curated for Unforgettable Celebrations
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#EEE7D8]/85">
            Explore coordinated chokers, layered temple harams, and signature emerald accents
            tailored for ceremonial brilliance.
          </p>
          <Link
            href="/shop?collection=The+Bridal+Edit"
            className="mt-8 inline-flex items-center gap-2 bg-[#C5A15B] px-8 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#102A25] transition hover:bg-[#DCC082]"
          >
            <span>Shop Now</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* SCROLLING TESTIMONIALS */}
      <section className="overflow-hidden border-b border-[#DFD6C5] bg-[#EEE7D8]/50 py-20">
        <div className="mx-auto mb-12 max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E7E3E]">
            Client Reflections
          </p>
          <h2 className="mt-2 font-serif text-3xl font-normal text-[#073D35] sm:text-4xl">
            Reflections of Elegance
          </h2>
        </div>

        <div className="relative w-full overflow-hidden">
          <div className="animate-va-marquee flex w-max gap-6 px-4">
            {scrollingTestimonials.map((item, idx) => (
              <blockquote
                key={`${item.id}-${idx}`}
                className="flex w-[320px] shrink-0 flex-col border border-[#DFD6C5] bg-[#F8F5EE] p-7 sm:w-[380px]"
              >
                <span className="mb-4 text-[10px] uppercase tracking-[0.2em] text-[#9E7E3E]">
                  {item.occasion}
                </span>
                <p className="font-serif text-lg leading-relaxed text-[#24231F]">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <footer className="mt-auto pt-6 text-xs text-[#81786B]">{item.author}</footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* INSTAGRAM GALLERY */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#9E7E3E]">
              @velora.aabarnaofficial
            </p>
            <h2 className="mt-2 font-serif text-3xl font-normal text-[#073D35] sm:text-4xl">
              Follow Our Aesthetic
            </h2>
          </div>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#073D35] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#F8F5EE] transition hover:bg-[#102A25]"
          >
            <InstagramIcon className="h-4 w-4 text-[#DCC082]" />
            <span>Follow Us on Instagram</span>
          </a>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {INSTAGRAM_GALLERY.map((item, idx) => (
            <a
              key={idx}
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-square overflow-hidden bg-[#EEE7D8]"
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-[#073D35]/0 transition-colors duration-300 group-hover:bg-[#073D35]/45">
                <InstagramIcon className="h-6 w-6 text-[#F8F5EE] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
