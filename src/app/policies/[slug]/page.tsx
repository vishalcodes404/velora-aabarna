import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const POLICIES: Record<string, { title: string; subtitle: string; body: string[] }> = {
  "privacy-policy": {
    title: "Privacy Policy",
    subtitle: "Velora Aabarna Store Policies",
    body: [
      "Velora Aabarna respects your privacy and is committed to protecting your personal information.",
      "Information you provide during account registration, checkout, or enquiries is used solely to process your orders, improve your shopping experience, and communicate order updates.",
      "We do not sell or rent customer personal data to third parties.",
    ],
  },
  terms: {
    title: "Terms & Conditions",
    subtitle: "Velora Aabarna Store Policies",
    body: [
      "Welcome to Velora Aabarna. By accessing or purchasing from our boutique, you agree to the terms outlined on this page.",
      "All jewellery imagery, designs, and brand assets are the property of Velora Aabarna. Prices are listed in Indian Rupees (INR) and are subject to updates without prior notice.",
      "For assistance with any order or policy question, please reach out to our client concierge.",
    ],
  },
  "shipping-policy": {
    title: "Shipping Policy",
    subtitle: "Velora Aabarna Store Policies",
    body: [
      "Complimentary shipping is available on all orders of ₹5,000 and above; a standard shipping fee of ₹199 applies to orders below ₹5,000.",
      "Orders are carefully packed in protective keepsake packaging and dispatched within 2–3 business days across India.",
      "Once dispatched, tracking details are shared directly with your registered email and mobile number.",
    ],
  },
  "return-policy": {
    title: "Return Policy",
    subtitle: "Velora Aabarna Store Policies",
    body: [
      "Each Velora Aabarna piece undergoes thorough quality checks prior to dispatch.",
      "In the rare event of transit damage or an incorrect item received, please notify our client concierge within 48 hours of delivery with an unboxing video for a smooth replacement or resolution.",
      "Returned items must be unused, unworn, and in their original packaging with tags intact.",
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(POLICIES).map((slug) => ({ slug }));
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
