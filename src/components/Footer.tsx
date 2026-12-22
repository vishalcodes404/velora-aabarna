"use client";

import Link from "next/link";
import { InstagramIcon } from "@/components/InstagramIcon";
import InstallAppButton from "@/components/InstallAppButton";
import { Mail, MapPin, Phone } from "lucide-react";

const INSTAGRAM_URL = "https://www.instagram.com/velora.aabarnaofficial/";

export default function Footer() {
  return (
    <footer className="border-t border-[#C5A15B]/30 bg-[#102A25] text-[#EEE7D8]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-5">
            <Link href="/" className="inline-flex items-center gap-3.5">
              <div className="h-16 w-16 overflow-hidden rounded-full border border-[#C5A15B]/60 bg-[#073D35] shadow-md">
                <img
                  src="/images/velora-logo.jpg"
                  alt="Velora Aabarna original emblem"
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <p className="font-serif text-xl tracking-[0.2em] text-[#F8F5EE]">
                  VELORA AABARNA
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.26em] text-[#DCC082]">
                  The Art of Timeless Adornment
                </p>
              </div>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-[#EEE7D8]/75">
              Traditional Indian luxury meets contemporary jewellery fashion. Crafted to celebrate
              timeless elegance and refined artistry.
            </p>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-[#C5A15B]/50 px-4 py-2 text-[11px] uppercase tracking-[0.18em] text-[#DCC082] transition hover:bg-[#C5A15B] hover:text-[#102A25]"
            >
              <InstagramIcon className="h-3.5 w-3.5" />
              <span>@velora.aabarnaofficial</span>
            </a>
            <InstallAppButton />
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="mb-5 font-serif text-lg tracking-[0.12em] text-[#DCC082]">
              Shop Jewellery
            </h3>
            <ul className="space-y-2.5 text-sm text-[#EEE7D8]/80">
              <li>
                <Link href="/shop" className="transition hover:text-[#C5A15B]">
                  All Jewellery
                </Link>
              </li>
              <li>
                <Link href="/shop?category=Necklace+Sets" className="transition hover:text-[#C5A15B]">
                  Necklace Sets
                </Link>
              </li>
              <li>
                <Link href="/shop?category=Jhumkas" className="transition hover:text-[#C5A15B]">
                  Jhumkas &amp; Earrings
                </Link>
              </li>
              <li>
                <Link href="/shop?category=Bridal+Jewellery" className="transition hover:text-[#C5A15B]">
                  Bridal Jewellery
                </Link>
              </li>
              <li>
                <Link href="/shop?category=Temple+Jewellery" className="transition hover:text-[#C5A15B]">
                  Temple Jewellery
                </Link>
              </li>
              <li>
                <Link href="/shop?category=Bangles" className="transition hover:text-[#C5A15B]">
                  Bangles, Chains &amp; Rings
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h3 className="mb-5 font-serif text-lg tracking-[0.12em] text-[#DCC082]">
              Client Care
            </h3>
            <ul className="space-y-2.5 text-sm text-[#EEE7D8]/80">
              <li>
                <Link href="/about" className="transition hover:text-[#C5A15B]">
                  About Velora Aabarna
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition hover:text-[#C5A15B]">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/account" className="transition hover:text-[#C5A15B]">
                  My Account
                </Link>
              </li>
              <li>
                <Link href="/policies/shipping-policy" className="transition hover:text-[#C5A15B]">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/return-policy" className="transition hover:text-[#C5A15B]">
                  Return Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/privacy-policy" className="transition hover:text-[#C5A15B]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/terms" className="transition hover:text-[#C5A15B]">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Placeholder Contact Column */}
          <div>
            <h3 className="mb-5 font-serif text-lg tracking-[0.12em] text-[#DCC082]">
              Boutique Concierge
            </h3>
            <ul className="space-y-3.5 text-sm text-[#EEE7D8]/80">
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A15B]" />
                <div>
                  <p>WhatsApp Concierge</p>
                  <a
                    href="https://wa.me/918807222385"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#DCC082] transition hover:underline"
                  >
                    +91 88072 22385
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A15B]" />
                <div>
                  <p>Client Support</p>
                  <a
                    href="mailto:veloraaabarna@gmail.com"
                    className="text-xs text-[#EEE7D8]/75 transition hover:text-[#DCC082]"
                  >
                    veloraaabarna@gmail.com
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A15B]" />
                <div>
                  <p>Velora Aabarna Studio</p>
                  <p className="text-xs leading-relaxed text-[#EEE7D8]/70">
                    7/156-9, Sivasakthi Amman Nagar,
                    <br />
                    Keeranatham, Coimbatore - 641035
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#C5A15B]/20 pt-8 text-xs text-[#EEE7D8]/60 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Velora Aabarna. All rights reserved.</p>
          <p className="text-center">
            The Art of Timeless Adornment
          </p>
        </div>
      </div>
    </footer>
  );
}
