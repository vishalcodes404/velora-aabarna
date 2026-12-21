"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Orders", href: "/orders" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, wishlist, setCartOpen, isHydrated, currentCustomer } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  const solidHeader = scrolled || !isHome || mobileOpen || searchOpen;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    router.push(`/shop?search=${encodeURIComponent(q)}`);
    setSearchOpen(false);
    setSearchQuery("");
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        solidHeader
          ? "border-b border-[#DFD6C5] bg-[#F8F5EE]/96 text-[#24231F] shadow-[0_2px_20px_rgba(7,61,53,0.06)] backdrop-blur-md"
          : "border-b border-white/10 bg-[#073D35] text-[#F8F5EE]"
      }`}
    >
      {/* Announcement Bar */}
      <div className="bg-[#102A25] px-4 py-2 text-center text-[11px] tracking-[0.2em] text-[#EEE7D8]">
        <span>Discover Timeless Elegance with Velora Aabarna.</span>
      </div>

      {/* Main Nav Container */}
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile Menu + Original Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm transition hover:bg-black/5 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/" className="group flex items-center gap-3" aria-label="Velora Aabarna Home">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#C5A15B]/60 bg-[#073D35] shadow-sm transition-transform duration-300 group-hover:scale-105">
              <img
                src="/images/velora-logo.jpg"
                alt="Velora Aabarna Logo"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col">
              <span
                className={`font-serif text-sm font-medium tracking-[0.14em] leading-none transition-colors sm:text-lg sm:tracking-[0.22em] ${
                  solidHeader ? "text-[#073D35]" : "text-[#F8F5EE]"
                }`}
              >
                Velora Aabarna
              </span>
              <span
                className={`mt-1 hidden text-[9px] uppercase tracking-[0.28em] sm:block ${
                  solidHeader ? "text-[#81786B]" : "text-[#DCC082]"
                }`}
              >
                The Art of Timeless Adornment
              </span>
            </div>
          </Link>
        </div>

        {/* Centre: Desktop Navigation Links */}
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.label}
                href={link.href}
                className={`relative py-1 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                  isActive
                    ? solidHeader
                      ? "text-[#073D35]"
                      : "text-[#DCC082]"
                    : solidHeader
                    ? "text-[#24231F]/80 hover:text-[#073D35]"
                    : "text-[#F8F5EE]/85 hover:text-[#DCC082]"
                }`}
              >
                {link.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-[1px] bg-[#C5A15B] transition-transform duration-300 ${
                    isActive ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Right: Utility Icons */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((o) => !o)}
            aria-label="Search jewellery"
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm transition hover:bg-[#C5A15B]/15"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.6} />
          </button>

          <Link
            href="/account"
            aria-label="Customer account"
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm transition hover:bg-[#C5A15B]/15"
          >
            <User className="h-[18px] w-[18px]" strokeWidth={1.6} />
          </Link>

          <Link
            href="/wishlist"
            aria-label={`Wishlist (${isHydrated ? wishlist.length : 0} items)`}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-sm transition hover:bg-[#C5A15B]/15"
          >
            <Heart className="h-[18px] w-[18px]" strokeWidth={1.6} />
            {isHydrated && wishlist.length > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#C5A15B] px-1 text-[10px] font-semibold text-[#102A25]">
                {wishlist.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Shopping bag (${isHydrated ? cartCount : 0} items)`}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-sm transition hover:bg-[#C5A15B]/15"
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.6} />
            {isHydrated && cartCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#073D35] px-1 text-[10px] font-semibold text-[#F8F5EE] ring-1 ring-[#C5A15B]">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#DFD6C5] bg-[#F8F5EE] px-4 py-4 text-[#24231F] shadow-sm">
          <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-2xl items-center gap-3">
            <Search className="h-4 w-4 text-[#81786B]" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search necklaces, peacock jhumkas, bridal sets, bangles..."
              className="w-full bg-transparent text-sm text-[#24231F] placeholder-[#81786B] focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 bg-[#073D35] px-5 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#F8F5EE] transition hover:bg-[#102A25]"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="p-1 text-[#81786B] hover:text-[#24231F]"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer Navigation */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="border-t border-[#DFD6C5] bg-[#F8F5EE] px-6 py-6 text-[#24231F] lg:hidden"
        >
          <div className="flex flex-col space-y-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="border-b border-[#EEE7D8] pb-3 text-sm font-medium uppercase tracking-[0.18em] text-[#24231F] transition hover:text-[#073D35]"
              >
                {link.label}
              </Link>
            ))}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <Link
                href="/account"
                className="border border-[#073D35]/20 px-4 py-2.5 text-center text-xs uppercase tracking-[0.15em] text-[#073D35]"
              >
                Account
              </Link>
              <Link
                href="/account"
                className="bg-[#073D35] px-4 py-2.5 text-center text-xs uppercase tracking-[0.15em] text-[#F8F5EE]"
              >
                {currentCustomer ? "Profile" : "Sign In"}
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
