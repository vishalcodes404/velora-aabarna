import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bridal, Temple & Everyday Jewellery Collections",
  description:
    "Explore curated covering jewellery collections by Velora Aabarna — The Bridal Edit, Temple Treasures, and Everyday Elegance. Traditional South Indian imitation jewellery online.",
  keywords: [
    "bridal jewellery sets online",
    "temple jewellery online India",
    "everyday fashion jewellery",
    "South Indian jewellery online",
    "The Bridal Edit",
    "Temple Treasures",
    "Everyday Elegance",
    "Velora Aabarna collections",
  ],
  alternates: { canonical: "/collections" },
  openGraph: {
    title: "Bridal, Temple & Everyday Jewellery Collections | Velora Aabarna",
    description:
      "Discover The Bridal Edit, Temple Treasures, and Everyday Elegance by Velora Aabarna.",
    url: "/collections",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Jewellery Collections | Velora Aabarna",
    description:
      "Curated bridal, temple, and everyday imitation jewellery collections online.",
  },
};

export default function CollectionsLayout({ children }: { children: React.ReactNode }) {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://veloraaabarna.in" },
      {
        "@type": "ListItem",
        position: 2,
        name: "Collections",
        item: "https://veloraaabarna.in/collections",
      },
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
