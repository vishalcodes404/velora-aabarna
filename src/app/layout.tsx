import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import StorefrontShell from "@/components/StorefrontShell";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VELORA AABARNA — The Art of Timeless Adornment",
  description:
    "Luxury Indian jewellery boutique by Velora Aabarna. Discover heritage-inspired necklaces, jhumkas, bangles, and bridal collections.",
  icons: {
    icon: [{ url: "/images/velora-logo.jpg", type: "image/jpeg" }],
    shortcut: "/images/velora-logo.jpg",
    apple: "/images/velora-logo.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable}`}>
      <head>
        <link rel="manifest" href="/manifest.json?v=2" />
        <meta name="theme-color" content="#073D35" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="Velora Admin" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="apple-touch-icon" href="/images/velora-logo.jpg" />
        <link rel="preload" as="image" href="/images/velora-logo.jpg" fetchPriority="high" />
        <link rel="preload" as="image" href="/images/hero-campaign.jpg" fetchPriority="high" />
      </head>
      <body className="min-h-screen bg-[#F8F5EE] font-sans text-[#24231F] antialiased">
        <StoreProvider>
          <StorefrontShell>{children}</StorefrontShell>
        </StoreProvider>
      </body>
    </html>
  );
}
