import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const POLICIES: Record<string, { title: string; subtitle: string; body: string[] }> = {
  "privacy-policy": {
    title: "Privacy Policy",
    subtitle: "Velora Aabarna Store Policies",
    body: [
      "Velora Aabarna respects your privacy and is committed to protecting your personal information.",
      "Information you provide during account registration, checkout, or enquiries is used solely to process your orders, improve your shopping experience, and communicate order updates.",
      "For any privacy enquiries, contact us at veloraaabarna@gmail.com or WhatsApp +91 88072 22385.",
    ],
  },
  terms: {
    title: "Terms & Conditions",
    subtitle: "Velora Aabarna Store Policies",
    body: [
      "All our jewellery is imitation / fashion jewellery, not real gold. Colour and design may look slightly different in photos due to lighting and screen settings.",
      "All prices are shown in Indian Rupees (₹) and include GST. Prices may change without prior notice.",
      "We accept Prepaid Orders Only — UPI / Card / Net Banking. Cash on Delivery (COD) is not accepted.",
      "All products, photos, and content on this website belong to Velora Aabarna.",
    ],
  },
  "shipping-policy": {
    title: "Shipping Policy",
    subtitle: "Velora Aabarna Store Policies",
    body: [
      "Orders are dispatched within 1 to 2 working days from our Coimbatore studio.",
      "Delivery takes 3 to 7 working days across India.",
      "Free shipping is available for all orders above ₹3,000. A standard ₹199 fee applies to orders of ₹3,000 and below.",
      "We cannot change the delivery address after dispatch. Please verify your details carefully when placing your order.",
    ],
  },
  "return-policy": {
    title: "Returns, Refunds & Cancellation",
    subtitle: "Velora Aabarna Store Policies",
    body: [
      "Returns are accepted only for damaged or wrong products, with a full unboxing video shared within 24 hours of delivery.",
      "Refunds will be processed within 5 to 7 working days to the same payment account. Change-of-mind returns are not accepted.",
      "You can cancel your order before dispatch by messaging us on WhatsApp (+91 88072 22385). Once dispatched, cancellation is not possible.",
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(POLICIES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const policy = POLICIES[slug] || POLICIES["privacy-policy"];
  const canonicalPath = `/policies/${POLICIES[slug] ? slug : "privacy-policy"}`;
  return {
    title: policy.title,
    description: policy.body[0],
    alternates: { canonical: canonicalPath },
    openGraph: {
      title: `${policy.title} | Velora Aabarna`,
      description: policy.body[0],
      url: canonicalPath,
      type: "article",
    },
  };
}

export default async function PolicyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const policy = POLICIES[slug] || POLICIES["privacy-policy"];

  return (
    <div className="min-h-[70vh] bg-[#F8F5EE]">
      <div className="border-b border-[#DFD6C5] bg-[#102A25] py-14 text-center text-[#F8F5EE]">
        <p className="text-[11px] uppercase tracking-[0.26em] text-[#DCC082]">{policy.subtitle}</p>
        <h1 className="mt-2 font-serif text-4xl font-light">{policy.title}</h1>
      </div>
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <div className="space-y-5 border border-[#DFD6C5] bg-white/70 p-8 text-sm leading-relaxed text-[#24231F]/85 sm:p-10">
          {policy.body.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#073D35] hover:text-[#9E7E3E]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return Home</span>
        </Link>
      </div>
    </div>
  );
}
