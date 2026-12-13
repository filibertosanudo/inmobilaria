import type { MetadataRoute } from "next";
import { negocio } from "@/lib/negocio";
import { COLONIAS, PROPIEDADES } from "@/lib/propiedades";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: negocio.urlSitio, changeFrequency: "daily", priority: 1 },
    { url: `${negocio.urlSitio}/propiedades`, changeFrequency: "daily", priority: 0.9 },
    { url: `${negocio.urlSitio}/vender`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${negocio.urlSitio}/credito`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${negocio.urlSitio}/colonias`, changeFrequency: "weekly", priority: 0.8 },
    ...COLONIAS.map((c) => ({
      url: `${negocio.urlSitio}/colonias/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...PROPIEDADES.map((p) => ({
      url: `${negocio.urlSitio}/propiedades/${p.slug}`,
      lastModified: p.publicada,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
