"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useStore } from "@/context/StoreContext";

const PROMPT_DISMISSED_KEY = "va_guest_login_prompt_dismissed_v1";

export default function LoginPromptModal() {
  const pathname = usePathname();
  const {
    isHydrated,
    currentCustomer,
    loginPromptReason,
    openLoginPrompt,
    closeLoginPrompt,
  } = useStore();

  // After 15 seconds, gently prompt guest visitors to sign in (once per session)
  useEffect(() => {
    if (!isHydrated || currentCustomer) return;
    if (pathname.startsWith("/account") || pathname.startsWith("/admin")) return;

    try {
      if (window.sessionStorage.getItem(PROMPT_DISMISSED_KEY)) return;
    } catch {
      // Ignore storage errors
    }

    const timer = window.setTimeout(() => {
      try {
        if (!window.sessionStorage.getItem(PROMPT_DISMISSED_KEY)) {
          openLoginPrompt("Sign in to unlock your personal wishlist, saved bag, and order tracking.");
        }
      } catch {
        openLoginPrompt("Sign in to unlock your personal wishlist, saved bag, and order tracking.");
      }
    }, 15000);

    return () => window.clearTimeout(timer);
  }, [isHydrated, currentCustomer, pathname, openLoginPrompt]);

  if (!loginPromptReason || currentCustomer) return null;

  const handleClose = () => {
    try {
      window.sessionStorage.setItem(PROMPT_DISMISSED_KEY, "1");
    } catch {
      // Ignore storage errors
    }
    closeLoginPrompt();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to Velora Aabarna"
      className="fixed inset-0 z-[96] flex items-center justify-center bg-[#04211c]/65 p-4 backdrop-blur-[2px]"
    >
      <div className="relative w-full max-w-md border border-[#C5A15B]/55 bg-[#F8F5EE] p-8 text-center shadow-2xl">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close sign in prompt"
          className="absolute right-4 top-4 p-1.5 text-[#81786B] transition hover:text-[#073D35]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mx-auto mb-5 h-20 w-20 overflow-hidden rounded-full border-2 border-[#C5A15B]/70 bg-[#073D35] shadow-md">
          <img
            src="/images/velora-logo.jpg"
            alt="Velora Aabarna"
            className="h-full w-full object-cover"
          />
        </div>

        <p className="text-[10px] uppercase tracking-[0.28em] text-[#9E7E3E]">
          Velora Aabarna
        </p>
        <h2 className="mt-2 font-serif text-3xl font-light text-[#073D35]">
          Sign In to Continue
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#81786B]">
          {loginPromptReason}
        </p>

        <div className="mt-7 space-y-2.5">
          <Link
            href="/account"
            onClick={handleClose}
            className="block w-full bg-[#073D35] py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#F8F5EE] transition hover:bg-[#102A25]"
          >
            Sign In / Create Account
          </Link>
          <button
            type="button"
            onClick={handleClose}
            className="block w-full border border-[#DFD6C5] py-3 text-xs uppercase tracking-[0.16em] text-[#81786B] transition hover:border-[#073D35] hover:text-[#073D35]"
          >
            Continue Browsing
          </button>
        </div>
      </div>
    </div>
  );
}
