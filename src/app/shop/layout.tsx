import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shop All Jewellery",
  description:
    "Browse Velora Aabarna's complete collection of traditional Indian imitation jewellery including necklace sets, jhumkas, earrings, bangles, bridal sets, temple jewellery, chains, and rings.",
  alternates: { canonical: "/shop" },
  openGraph: {
    title: "Shop All Jewellery | Velora Aabarna",
    description:
      "Explore traditional Indian imitation jewellery crafted for festive and bridal styling.",
    url: "/shop",
    type: "website",
  },
};

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
