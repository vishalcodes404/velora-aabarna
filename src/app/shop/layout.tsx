import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shop Covering & Imitation Jewellery Online",
  description:
    "Browse Velora Aabarna's online collection of covering and imitation jewellery from Coimbatore — bridal jewellery sets, temple jewellery, necklace sets, jhumkas, bangles, chains, and rings.",
  keywords: [
    "covering jewellery online",
    "traditional imitation jewellery",
    "bridal jewellery sets online",
    "temple jewellery online India",
    "South Indian jewellery online",
    "jhumkas online",
    "necklace sets online",
    "bangles online India",
  ],
  alternates: { canonical: "/shop" },
  openGraph: {
    title: "Shop Covering & Imitation Jewellery Online | Velora Aabarna",
    description:
      "Explore traditional South Indian imitation and covering jewellery delivered across India from Coimbatore.",
    url: "/shop",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Shop Covering & Imitation Jewellery Online | Velora Aabarna",
    description:
      "Shop bridal jewellery, temple jewellery, necklace sets, jhumkas, bangles, chains, and rings online.",
  },
};

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://veloraaabarna.in" },
      { "@type": "ListItem", position: 2, name: "Shop", item: "https://veloraaabarna.in/shop" },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {children}
    </>
  );
}
