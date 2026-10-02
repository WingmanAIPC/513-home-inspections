import type { MetadataRoute } from "next";
import { business } from "@/lib/site/business";

export default function robots(): MetadataRoute.Robots {
  return {
    // The hub is private business tooling; keep it and the API out of search.
    rules: { userAgent: "*", allow: "/", disallow: ["/hub", "/api"] },
    sitemap: `${business.url}/sitemap.xml`,
  };
}
