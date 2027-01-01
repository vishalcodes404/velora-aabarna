import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Jewellery Collections",
  description:
    "Discover curated Velora Aabarna collections — The Bridal Edit, Temple Treasures, and Everyday Elegance.",
  alternates: { canonical: "/collections" },
  openGraph: {
    title: "Jewellery Collections | Velora Aabarna",
    description:
      "Explore The Bridal Edit, Temple Treasures, and Everyday Elegance by Velora Aabarna.",
    url: "/collections",
    type: "website",
  },
};

export default function CollectionsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
