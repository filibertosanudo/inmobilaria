import type { MetadataRoute } from "next";
import { negocio } from "@/lib/negocio";
import { PROPIEDADES } from "@/lib/propiedades";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: negocio.urlSitio, changeFrequency: "daily", priority: 1 },
    { url: `${negocio.urlSitio}/propiedades`, changeFrequency: "daily", priority: 0.9 },
    ...PROPIEDADES.map((p) => ({
      url: `${negocio.urlSitio}/propiedades/${p.slug}`,
      lastModified: p.publicada,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
