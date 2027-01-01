import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS } from "@/data/mockData";

const SITE_URL = "https://veloraaabarna.in";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/shop`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/collections`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/policies/privacy-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/policies/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/policies/shipping-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/policies/return-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  let productEntries: MetadataRoute.Sitemap = [];
  let categoryEntries: MetadataRoute.Sitemap = [];

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (supabaseUrl && supabaseAnonKey) {
    try {
      // Uses ONLY public anon key — never service_role, never private customer data
      const supabase = createClient(supabaseUrl, supabaseAnonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });

      const [productsRes, categoriesRes] = await Promise.all([
        supabase
          .from("products")
          .select("id, slug, updated_at")
          .eq("published", true),
        supabase.from("categories").select("name, slug"),
      ]);

      if (!productsRes.error && Array.isArray(productsRes.data) && productsRes.data.length > 0) {
        productEntries = productsRes.data.map((p) => ({
          url: `${SITE_URL}/products/${encodeURIComponent(String(p.slug || p.id))}`,
          lastModified: p.updated_at ? new Date(String(p.updated_at)) : now,
          changeFrequency: "weekly" as const,
          priority: 0.8,
        }));
      }

      if (!categoriesRes.error && Array.isArray(categoriesRes.data) && categoriesRes.data.length > 0) {
        categoryEntries = categoriesRes.data.map((c) => ({
          url: `${SITE_URL}/shop?category=${encodeURIComponent(String(c.name || c.slug))}`,
          lastModified: now,
          changeFrequency: "weekly" as const,
          priority: 0.7,
        }));
      }
    } catch {
      // Fall back to static catalogue seed below if Supabase is temporarily unreachable
    }
  }

  if (productEntries.length === 0) {
    productEntries = INITIAL_PRODUCTS.filter((p) => p.published).map((p) => ({
      url: `${SITE_URL}/products/${encodeURIComponent(p.slug || p.id)}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
  }

  if (categoryEntries.length === 0) {
    categoryEntries = INITIAL_CATEGORIES.map((c) => ({
      url: `${SITE_URL}/shop?category=${encodeURIComponent(c.name)}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));
  }

  return [...staticRoutes, ...categoryEntries, ...productEntries];
}
