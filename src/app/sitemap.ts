import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/site/blog";
import { business } from "@/lib/site/business";
import { cities, cityPath } from "@/lib/site/cities";
import { services } from "@/lib/site/services";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${business.url}${path}`;
  return [
    { url: url("/"), priority: 1 },
    ...["/services", "/about", "/service-area", "/blog", "/contact", "/book"].map((path) => ({
      url: url(path),
      priority: 0.8,
    })),
    ...services.map((service) => ({ url: url(`/services/${service.slug}`), priority: 0.9 })),
    ...cities.map((city) => ({ url: url(cityPath(city)), priority: 0.6 })),
    ...getPosts().map((post) => ({ url: url(`/${post.slug}`), lastModified: post.date, priority: 0.5 })),
  ];
}
