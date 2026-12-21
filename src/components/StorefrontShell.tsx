"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import QuickViewModal from "@/components/QuickViewModal";
import ToastHost from "@/components/ToastHost";
import CinematicIntro from "@/components/CinematicIntro";
import ProductTransitionOverlay from "@/components/ProductTransitionOverlay";
import WhatsAppButton from "@/components/WhatsAppButton";
import LoginPromptModal from "@/components/LoginPromptModal";

export default function StorefrontShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return (
      <>
        {children}
        <ToastHost />
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <CinematicIntro />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      <QuickViewModal />
      <ProductTransitionOverlay />
      <WhatsAppButton />
      <LoginPromptModal />
      <ToastHost />
    </div>
  );
}
