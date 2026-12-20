"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import ProductCard from "@/components/ProductCard";

const PRICE_RANGES = [
  { label: "All Prices", min: 0, max: Infinity },
  { label: "Under ₹3,000", min: 0, max: 3000 },
  { label: "₹3,000 – ₹10,000", min: 3000, max: 10000 },
  { label: "₹10,000 – ₹20,000", min: 10000, max: 20000 },
  { label: "Above ₹20,000", min: 20000, max: Infinity },
];

function ShopContent() {
  const searchParams = useSearchParams();
  const { products, categories } = useStore();

  const initialCategory = searchParams.get("category") || "All";
  const initialCollection = searchParams.get("collection") || "All";
  const initialSearch = searchParams.get("search") || "";
  const initialSort = searchParams.get("sort") || "featured";

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedCollection, setSelectedCollection] = useState(initialCollection);
  const [selectedPriceIdx, setSelectedPriceIdx] = useState(0);
  const [availability, setAvailability] = useState<"all" | "in-stock">("all");
  const [sortBy, setSortBy] = useState(initialSort);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setSelectedCategory(searchParams.get("category") || "All");
    setSelectedCollection(searchParams.get("collection") || "All");
    setSearchQuery(searchParams.get("search") || "");
    if (searchParams.get("sort")) setSortBy(searchParams.get("sort") || "featured");
  }, [searchParams]);

  const filteredProducts = useMemo(() => {
    const range = PRICE_RANGES[selectedPriceIdx];
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      if (!p.published) return false;
      if (selectedCategory !== "All" && p.category !== selectedCategory) return false;
      if (selectedCollection !== "All" && p.collection !== selectedCollection) return false;
      if (p.price < range.min || p.price > range.max) return false;
      if (availability === "in-stock" && p.stock <= 0) return false;
      if (q) {
        const hay = `${p.name} ${p.category} ${p.collection} ${p.shortDescription}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        sorted.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
      case "popular":
        sorted.sort((a, b) => Number(Boolean(b.isBestseller)) - Number(Boolean(a.isBestseller)));
        break;
      default:
        break;
    }
    return sorted;
  }, [products, selectedCategory, selectedCollection, selectedPriceIdx, availability, sortBy, searchQuery]);

  const clearFilters = () => {
    setSelectedCategory("All");
    setSelectedCollection("All");
    setSelectedPriceIdx(0);
    setAvailability("all");
    setSearchQuery("");
    setSortBy("featured");
  };

  return (
    <div className="min-h-screen bg-[#F8F5EE]">
      {/* Header Banner */}
      <div className="border-b border-[#DFD6C5] bg-[#102A25] py-14 text-center text-[#F8F5EE]">
        <p className="text-[11px] uppercase tracking-[0.28em] text-[#DCC082]">
          Curated Collection
        </p>
        <h1 className="mt-2 font-serif text-4xl font-light sm:text-5xl">
          {selectedCollection !== "All"
            ? selectedCollection
            : selectedCategory !== "All"
            ? selectedCategory
            : "The Jewellery Gallery"}
        </h1>
        <p className="mx-auto mt-3 max-w-xl px-4 text-xs text-[#EEE7D8]/75 sm:text-sm">
          Timeless silhouettes crafted to celebrate traditional Indian artistry and modern grace.
        </p>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Controls Toolbar */}
        <div className="mb-8 flex flex-col gap-4 border-b border-[#DFD6C5] pb-6 md:flex-row md:items-center md:justify-between">
          {/* Search Input */}
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#81786B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search jewellery names or categories..."
              className="w-full border border-[#DFD6C5] bg-white/70 py-2.5 pl-10 pr-9 text-sm text-[#24231F] placeholder-[#81786B] focus:border-[#073D35] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#81786B] hover:text-[#24231F]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Right Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setFiltersOpen((o) => !o)}
              className="inline-flex items-center gap-2 border border-[#DFD6C5] bg-white/70 px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-[#24231F] lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
            </button>

            <span className="text-xs text-[#81786B]">
              {filteredProducts.length} {filteredProducts.length === 1 ? "piece" : "pieces"}
            </span>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="border border-[#DFD6C5] bg-white/70 px-3.5 py-2.5 text-xs text-[#24231F] focus:border-[#073D35] focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="popular">Popular Products</option>
              <option value="newest">Newest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-10 lg:flex-row">
          {/* Sidebar Filters */}
          <aside
            className={`w-full shrink-0 space-y-8 lg:block lg:w-60 ${
              filtersOpen ? "block" : "hidden"
            }`}
          >
            {/* Category Filter */}
            <div>
              <h3 className="mb-3 font-serif text-lg text-[#073D35]">Category</h3>
              <ul className="space-y-1.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("All")}
                    className={`w-full text-left transition ${
                      selectedCategory === "All"
                        ? "font-medium text-[#073D35]"
                        : "text-[#81786B] hover:text-[#24231F]"
                    }`}
                  >
                    All Categories
                  </button>
                </li>
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(cat.name)}
                      className={`w-full text-left transition ${
                        selectedCategory === cat.name
                          ? "font-medium text-[#073D35]"
                          : "text-[#81786B] hover:text-[#24231F]"
                      }`}
                    >
                      {cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Collection Filter */}
            <div className="border-t border-[#DFD6C5] pt-6">
              <h3 className="mb-3 font-serif text-lg text-[#073D35]">Collection</h3>
              <ul className="space-y-1.5 text-sm">
                {["All", "The Bridal Edit", "Temple Treasures", "Everyday Elegance"].map((col) => (
                  <li key={col}>
                    <button
                      type="button"
                      onClick={() => setSelectedCollection(col)}
                      className={`w-full text-left transition ${
                        selectedCollection === col
                          ? "font-medium text-[#073D35]"
                          : "text-[#81786B] hover:text-[#24231F]"
                      }`}
                    >
                      {col === "All" ? "All Collections" : col}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Price Filter */}
            <div className="border-t border-[#DFD6C5] pt-6">
              <h3 className="mb-3 font-serif text-lg text-[#073D35]">Price Range</h3>
              <ul className="space-y-1.5 text-sm">
                {PRICE_RANGES.map((range, idx) => (
                  <li key={range.label}>
                    <button
                      type="button"
                      onClick={() => setSelectedPriceIdx(idx)}
                      className={`w-full text-left transition ${
                        selectedPriceIdx === idx
                          ? "font-medium text-[#073D35]"
                          : "text-[#81786B] hover:text-[#24231F]"
                      }`}
                    >
                      {range.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Availability */}
            <div className="border-t border-[#DFD6C5] pt-6">
              <h3 className="mb-3 font-serif text-lg text-[#073D35]">Availability</h3>
              <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#24231F]">
                <input
                  type="checkbox"
                  checked={availability === "in-stock"}
                  onChange={(e) => setAvailability(e.target.checked ? "in-stock" : "all")}
                  className="accent-[#073D35]"
                />
                <span>In Stock Only</span>
              </label>
            </div>

            <button
              type="button"
              onClick={clearFilters}
              className="w-full border border-[#073D35]/25 py-2.5 text-[11px] uppercase tracking-[0.16em] text-[#073D35] transition hover:bg-[#073D35] hover:text-[#F8F5EE]"
            >
              Clear All Filters
            </button>
          </aside>

          {/* Product Grid */}
          <div className="flex-1">
            {filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center border border-[#DFD6C5] bg-[#EEE7D8]/40 px-6 py-20 text-center">
                <p className="font-serif text-2xl text-[#073D35]">No jewellery found</p>
                <p className="mt-2 max-w-sm text-sm text-[#81786B]">
                  We couldn&apos;t find any pieces matching your current search or filter selection.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 bg-[#073D35] px-6 py-3 text-xs uppercase tracking-[0.18em] text-[#F8F5EE] hover:bg-[#102A25]"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:gap-7 md:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center bg-[#F8F5EE] text-sm text-[#81786B]">
          Loading jewellery catalogue...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
