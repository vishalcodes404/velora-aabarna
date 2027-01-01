export default function HomeStructuredData() {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Velora Aabarna",
    description:
      "Online-only imitation and covering jewellery brand based in Coimbatore, Tamil Nadu, delivering across India.",
    url: "https://veloraaabarna.in",
    logo: "https://veloraaabarna.in/images/velora-logo.jpg",
    email: "veloraaabarna@gmail.com",
    telephone: "+918807222385",
    areaServed: "IN",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Coimbatore",
      addressRegion: "Tamil Nadu",
      addressCountry: "IN",
    },
    sameAs: ["https://www.instagram.com/velora.aabarnaofficial/"],
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Velora Aabarna",
    url: "https://veloraaabarna.in",
    potentialAction: {
      "@type": "SearchAction",
      target: "https://veloraaabarna.in/shop?q={search_term_string}",
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
    </>
  );
}
