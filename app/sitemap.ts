import type { MetadataRoute } from "next";
import { source } from "@/lib/source";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = new Set([
    "/",
    ...source.getPages().map((page) => page.url),
    "/blocks/subscription-checkout",
  ]);

  return [...paths].map((path) => ({ url: absoluteUrl(path) }));
}
