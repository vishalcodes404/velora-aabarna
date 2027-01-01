import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/admin/",
          "/cart",
          "/checkout",
          "/account",
          "/orders",
          "/wishlist",
          "/api/",
        ],
      },
    ],
    sitemap: "https://veloraaabarna.in/sitemap.xml",
    host: "https://veloraaabarna.in",
  };
}
