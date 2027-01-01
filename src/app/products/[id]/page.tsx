import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import { INITIAL_PRODUCTS } from "@/data/mockData";
import ProductDetailClient from "./ProductDetailClient";

const SITE_URL = "https://veloraaabarna.in";

interface SeoProduct {
  id: string;
  slug: string;
  name: string;
  description: string;
  shortDescription: string;
  price: number;
  stock: number;
  category: string;
  images: string[];
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function fetchProductForSeo(idOrSlug: string): Promise<SeoProduct | null> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (supabaseUrl && supabaseAnonKey) {
    try {
      // Uses ONLY public anon key — never service_role, never private customer data
      const supabase = createClient(supabaseUrl, supabaseAnonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });

      const baseQuery = supabase
        .from("products")
        .select(
          "id, slug, name, description, short_description, price, stock, images, categories(name)"
        )
        .eq("published", true);

      const { data } = UUID_RE.test(idOrSlug)
        ? await baseQuery.eq("id", idOrSlug).maybeSingle()
        : await baseQuery.eq("slug", idOrSlug).maybeSingle();

      if (data) {
        const cat = Array.isArray(data.categories)
          ? data.categories[0]
          : data.categories;
        const images = Array.isArray(data.images)
          ? data.images.map((img) => String(img)).filter(Boolean)
          : [];
        return {
          id: String(data.id),
          slug: String(data.slug || data.id),
          name: String(data.name || "Jewellery Piece"),
          description: String(data.description || data.short_description || ""),
          shortDescription: String(data.short_description || data.description || ""),
          price: Number(data.price || 0),
          stock: Number(data.stock || 0),
          category: String((cat as { name?: string } | null)?.name || "Jewellery"),
          images,
        };
      }
    } catch {
      // Fall back to static catalogue below if Supabase is temporarily unreachable
    }
  }

  const local = INITIAL_PRODUCTS.find(
    (p) => p.published && (p.id === idOrSlug || p.slug === idOrSlug)
  );
  if (!local) return null;

  return {
    id: local.id,
    slug: local.slug || local.id,
    name: local.name,
    description: local.description,
    shortDescription: local.shortDescription,
    price: local.price,
    stock: local.stock,
    category: local.category,
    images: local.images,
  };
}

function toAbsoluteUrl(src: string): string {
  if (!src) return `${SITE_URL}/images/hero-campaign.jpg`;
  if (src.startsWith("http://") || src.startsWith("https://")) return src;
  return `${SITE_URL}${src.startsWith("/") ? "" : "/"}${src}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await fetchProductForSeo(id);

  if (!product) {
    return {
      title: "Product Details",
      description:
        "Discover traditional Indian imitation jewellery handcrafted in heritage-inspired designs at Velora Aabarna.",
    };
  }

  const canonicalPath = `/products/${encodeURIComponent(product.slug || product.id)}`;
  const rawDesc =
    product.shortDescription ||
    product.description ||
    `Shop ${product.name} (${product.category}) online at Velora Aabarna. Covering and imitation jewellery delivered across India from Coimbatore.`;
  const description = rawDesc.slice(0, 160);
  const ogImage = toAbsoluteUrl(product.images[0] || "/images/hero-campaign.jpg");
  const keywords = Array.from(
    new Set([
      product.name,
      `${product.name} online`,
      product.category,
      `${product.category} online India`,
      "covering jewellery online",
      "imitation jewellery online India",
      "traditional South Indian jewellery",
      "Velora Aabarna",
      "covering jewellery Coimbatore",
    ])
  );

  return {
    title: `${product.name} — ${product.category}`,
    description,
    keywords,
    alternates: { canonical: canonicalPath },
    openGraph: {
      type: "website",
      url: `${SITE_URL}${canonicalPath}`,
      title: `${product.name} — ${product.category} | Velora Aabarna`,
      description,
      images: [{ url: ogImage, alt: `${product.name} — ${product.category}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} — ${product.category} | Velora Aabarna`,
      description,
      images: [ogImage],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await fetchProductForSeo(id);

  const canonicalUrl = product
    ? `${SITE_URL}/products/${encodeURIComponent(product.slug || product.id)}`
    : `${SITE_URL}/products/${encodeURIComponent(id)}`;

  const productJsonLd = product
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        sku: product.id,
        name: product.name,
        image: product.images.map(toAbsoluteUrl),
        description: product.description || product.shortDescription,
        category: product.category,
        brand: {
          "@type": "Brand",
          name: "Velora Aabarna",
        },
        offers: {
          "@type": "Offer",
          url: canonicalUrl,
          priceCurrency: "INR",
          price: product.price,
          itemCondition: "https://schema.org/NewCondition",
          availability:
            product.stock > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          seller: {
            "@type": "Organization",
            name: "Velora Aabarna",
          },
        },
      }
    : null;

  const breadcrumbJsonLd = product
    ? {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Shop",
            item: `${SITE_URL}/shop`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: product.category,
            item: `${SITE_URL}/shop?category=${encodeURIComponent(product.category)}`,
          },
          {
            "@type": "ListItem",
            position: 4,
            name: product.name,
            item: canonicalUrl,
          },
        ],
      }
    : null;

  return (
    <>
      {productJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />
      )}
      {breadcrumbJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
      )}
      <ProductDetailClient />
    </>
  );
}
