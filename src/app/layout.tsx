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
  metadataBase: new URL("https://veloraaabarna.in"),
  title: {
    default: "Covering Jewellery Online in Coimbatore | Velora Aabarna",
    template: "%s | Velora Aabarna",
  },
  description:
    "Discover beautiful covering jewellery online with Velora Aabarna, Coimbatore. Shop elegant bridal jewellery, temple jewellery, necklace sets, bangles and jhumkas.",
  keywords: [
    "covering jewellery in Coimbatore",
    "covering jewellery online",
    "imitation jewellery online India",
    "bridal jewellery sets",
    "temple jewellery",
    "antique gold tone jewellery",
    "jhumkas online",
    "necklace sets",
    "traditional South Indian jewellery",
    "Velora Aabarna",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://veloraaabarna.in",
    siteName: "Velora Aabarna",
    title: "Covering Jewellery Online in Coimbatore | Velora Aabarna",
    description:
      "Discover beautiful covering jewellery online with Velora Aabarna, Coimbatore. Shop elegant bridal jewellery, temple jewellery, necklace sets, bangles and jhumkas.",
    images: [
      {
        url: "/images/hero-campaign.jpg",
        width: 1200,
        height: 630,
        alt: "Velora Aabarna — Covering and Imitation Jewellery Online in Coimbatore",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Covering Jewellery Online in Coimbatore | Velora Aabarna",
    description:
      "Discover beautiful covering jewellery online with Velora Aabarna, Coimbatore. Shop bridal jewellery, temple jewellery, necklace sets, bangles and jhumkas.",
    images: ["/images/hero-campaign.jpg"],
  },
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
