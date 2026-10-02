import { business } from "./business";
import { cities } from "./cities";
import type { Service } from "./services";

// Structured data, mirroring what the current site publishes so the local
// business listing stays consistent for search engines.

export const businessSchema = {
  "@context": "https://schema.org",
  "@type": "HomeAndConstructionBusiness",
  "@id": `${business.url}/#business`,
  name: business.legalName,
  legalName: business.legalName,
  url: `${business.url}/`,
  telephone: "+15136386893",
  email: business.email,
  priceRange: "$$",
  description:
    "Family-owned home inspection company based in Fairfield, Ohio. Andy Waldner, an InterNACHI Certified Professional Inspector with more than 25 years in construction, inspects homes across Greater Cincinnati, Dayton and Southwest Ohio.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "PO Box 18925",
    addressLocality: business.city,
    addressRegion: business.region,
    postalCode: business.postalCode,
    addressCountry: "US",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "08:00",
      closes: "18:00",
    },
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Saturday"], opens: "09:00", closes: "15:00" },
  ],
  areaServed: [
    { "@type": "AdministrativeArea", name: "Southwest Ohio" },
    ...business.counties.map((county) => ({ "@type": "AdministrativeArea", name: `${county} County` })),
    ...cities.map((city) => ({ "@type": "City", name: city.name })),
  ],
  founder: { "@type": "Person", name: business.owner, jobTitle: "Owner & Lead Inspector" },
  sameAs: Object.values(business.social),
};

export const serviceSchema = (service: Service) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  name: service.name,
  description: service.metaDescription,
  url: `${business.url}/services/${service.slug}`,
  provider: { "@id": `${business.url}/#business` },
  areaServed: { "@type": "AdministrativeArea", name: "Southwest Ohio" },
});

export const faqSchema = (items: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
});
