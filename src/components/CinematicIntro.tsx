"use client";

import { useEffect, useState } from "react";

const PARTICLES = [
  { left: "12%", top: "24%", size: 3, delay: "0.2s", duration: "4.6s" },
  { left: "24%", top: "68%", size: 2, delay: "0.8s", duration: "5.2s" },
  { left: "34%", top: "18%", size: 2.5, delay: "1.1s", duration: "4.2s" },
  { left: "42%", top: "78%", size: 3, delay: "0.5s", duration: "5.6s" },
  { left: "58%", top: "16%", size: 2, delay: "1.4s", duration: "4.8s" },
  { left: "66%", top: "72%", size: 3, delay: "0.3s", duration: "5.1s" },
  { left: "78%", top: "28%", size: 2.5, delay: "0.9s", duration: "4.5s" },
  { left: "86%", top: "62%", size: 2, delay: "1.2s", duration: "5.4s" },
  { left: "18%", top: "48%", size: 2, delay: "1.6s", duration: "4.9s" },
  { left: "82%", top: "44%", size: 2.5, delay: "0.4s", duration: "4.4s" },
  { left: "49%", top: "12%", size: 2, delay: "0.7s", duration: "5.3s" },
  { left: "52%", top: "86%", size: 2.5, delay: "1.0s", duration: "4.7s" },
];

function waitForImageElement(img: HTMLImageElement): Promise<void> {
  if (img.complete && img.naturalWidth > 0) {
    if (typeof img.decode === "function") {
      return img.decode().catch(() => {});
    }
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const done = () => {
      if (typeof img.decode === "function") {
        img.decode().then(resolve).catch(resolve);
      } else {
        resolve();
      }
    };
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", () => resolve(), { once: true });
  });
}

function preloadSrc(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      if (typeof img.decode === "function") {
        img.decode().then(resolve).catch(resolve);
      } else {
        resolve();
      }
    };
    img.onerror = () => resolve();
    img.src = src;
  });
}

export default function CinematicIntro() {
  // Start visible on every full page load / browser refresh (never flashes half-loaded page).
  // Stays unmounted across in-app client-side <Link> navigations.
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!visible) return;

    let cancelled = false;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let minTimeDone = prefersReduced;
    let assetsDone = false;
    let hasExited = false;

    const triggerExit = () => {
      if (cancelled || hasExited) return;
      if (!minTimeDone || !assetsDone) return;
      hasExited = true;
      setExiting(true);
      window.setTimeout(() => {
        if (!cancelled) setVisible(false);
      }, prefersReduced ? 150 : 700);
    };

    // 1. Minimum cinematic reveal duration (4.2s on normal motion)
    const minTimer = prefersReduced
      ? null
      : window.setTimeout(() => {
          minTimeDone = true;
          triggerExit();
        }, 4200);

    // 2. Safety cap (20s max) so intro never blocks indefinitely on stalled network
    const maxTimer = window.setTimeout(() => {
      minTimeDone = true;
      assetsDone = true;
      triggerExit();
    }, 20000);

    // 3. Wait for full page load + fonts + all visible images
    const waitForFullSite = async () => {
      if (document.readyState !== "complete") {
        await new Promise<void>((resolve) => {
          window.addEventListener("load", () => resolve(), { once: true });
        });
      }

      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready.catch(() => {});
      }

      const criticalSrcs = [
        "/images/velora-logo.jpg",
        "/images/hero-campaign.jpg",
        "/images/collection-bridal.jpg",
      ];
      const domImgs = Array.from(document.querySelectorAll("img"));

      await Promise.all([
        ...criticalSrcs.map(preloadSrc),
        ...domImgs.map(waitForImageElement),
      ]);

      assetsDone = true;
      triggerExit();
    };

    waitForFullSite();

    return () => {
      cancelled = true;
      if (minTimer !== null) window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Velora Aabarna Brand Introduction"
      aria-modal="true"
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#04211c] transition-opacity duration-700 ease-out ${
        exiting ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* Peacock-feather inspired atmospheric emerald background */}
      <div className="peacock-texture absolute inset-0" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 44%, rgba(7,61,53,0.55) 0%, rgba(4,33,28,0.92) 66%, #021410 100%)",
        }}
      />

      {/* Delicate floating antique-gold particles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-[#C5A15B]"
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              boxShadow: "0 0 10px rgba(197, 161, 91, 0.7)",
              animation: `vaFloatParticle ${p.duration} ease-in-out ${p.delay} infinite`,
            }}
          />
        ))}
      </div>

      {/* Central Emblem & Signature Reveal */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        {/* Soft golden ambient halo */}
        <div
          className="animate-va-halo pointer-events-none absolute -top-10 h-64 w-64 rounded-full blur-3xl sm:h-80 sm:w-80"
          style={{
            background:
              "radial-gradient(circle, rgba(197,161,91,0.32) 0%, rgba(7,61,53,0.12) 55%, transparent 75%)",
          }}
        />

        {/* Original Logo with Golden Light Sweep */}
        <div className="animate-va-logo relative mb-8 h-40 w-40 overflow-hidden rounded-full border border-[#C5A15B]/45 bg-[#073D35] shadow-[0_18px_60px_rgba(0,0,0,0.6)] sm:h-52 sm:w-52">
          <img
            src="/images/velora-logo.jpg"
            alt="Velora Aabarna original emblem"
            loading="eager"
            decoding="sync"
            className="h-full w-full object-cover"
          />
          {/* Subtle golden light sweep */}
          <div
            aria-hidden="true"
            className="animate-va-sweep pointer-events-none absolute inset-y-0 -left-1/2 w-1/2"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(220,192,130,0.18) 35%, rgba(255,243,210,0.62) 50%, rgba(220,192,130,0.18) 65%, transparent 100%)",
            }}
          />
        </div>

        {/* Brand Name */}
        <h1 className="animate-va-title font-serif text-3xl font-light tracking-[0.34em] text-[#F8F5EE] sm:text-5xl">
          VELORA AABARNA
        </h1>

        {/* Drawn Antique-Gold Line */}
        <div
          aria-hidden="true"
          className="animate-va-line my-5 h-[1px] w-44 origin-center bg-gradient-to-r from-transparent via-[#C5A15B] to-transparent sm:w-64"
        />

        {/* Tagline */}
        <p className="animate-va-tagline text-[10px] font-medium tracking-[0.42em] text-[#DCC082] sm:text-xs">
          THE ART OF TIMELESS ADORNMENT
        </p>
      </div>
    </div>
  );
}
