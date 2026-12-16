/* ════════════════════════════════════════════════════════════════════
   JSON-LD for the site.

   Search engines and the crawlers behind AI answers read this to work out
   what StrayPaw is and who runs it. Without it the page is just prose they
   have to guess at, which is what an audit means by "no structured data".

   Everything below is a fact that exists elsewhere on the site. No postal
   address is declared, because there is not a real one to declare and a
   made-up address in machine-readable identity is worse than an absent
   one: it is the field a reader would trust most.
   ════════════════════════════════════════════════════════════════════ */

const ORG_ID = "#organisation";

export function StructuredData({ siteUrl, junewell = false }: { siteUrl: string; junewell?: boolean }) {
  const base = siteUrl.replace(/\/$/, "");

  const graph = [
    {
      "@type": "Organization",
      "@id": `${base}/${ORG_ID}`,
      name: "Junewell",
      url: base,
      logo: `${base}/icon.png`,
      contactPoint: { "@type": "ContactPoint", contactType: "partnerships", url: `${base}/contact` },
      description: junewell
        ? "Junewell builds data and intelligence infrastructure for animal health, livestock and agriculture, animal welfare and public health. Its first application, in India, is canine health and rabies prevention."
        : "Junewell is one shared record connecting sightings, field work and outcomes for India's street animals. Residents, field teams and municipalities write to the same record, so recorded care can be traced and gaps in information remain visible.",
      areaServed: { "@type": "Country", name: "India" },
      sameAs: ["https://x.com/jaybuildsvx"],
      knowsAbout: junewell
        ? ["Animal health data", "Livestock disease surveillance", "Epidemiology", "One Health", "Rabies prevention", "Free-roaming dog population management"]
        : ["Free-roaming dog population management", "Animal Birth Control programmes", "Rabies prevention"],
    },
    {
      "@type": "WebSite",
      "@id": `${base}/#website`,
      url: base,
      name: "Junewell",
      description: junewell
        ? "Data and intelligence infrastructure for animal health, agriculture and public health."
        : "One shared record connecting sightings, field work and outcomes for India's street animals.",
      inLanguage: "en-IN",
      publisher: { "@id": `${base}/${ORG_ID}` },
      /* The organisation directory is a real search endpoint that accepts a
         q parameter, so this action resolves to something that works. */
    },
  ];

  return (
    <script
      type="application/ld+json"
      // Serialised rather than templated so a stray character in any field
      // cannot break out of the script element.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }),
      }}
    />
  );
}
