import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with Velora Aabarna in Coimbatore for orders, enquiries, and support via WhatsApp (+91 88072 22385) or email (veloraaabarna@gmail.com).",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact Us | Velora Aabarna",
    description:
      "Reach Velora Aabarna for jewellery enquiries and customer support.",
    url: "/contact",
    type: "website",
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
