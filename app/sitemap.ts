import type { MetadataRoute } from "next";
import { absoluteUrl, getSeoTargets, siteOrigin } from "@/lib/seo";
import { isSitemapEligible } from "@/lib/seo-fields";
import { readSeo } from "@/lib/seo-store";
import { readRedirects } from "@/lib/technical-seo";

export const revalidate = 30;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [targets, saved, redirects] = await Promise.all([getSeoTargets(), readSeo(), readRedirects().catch(()=>[])]);
  const sources = new Set(redirects.map(rule=>rule.from));
  const records = new Map(saved?.pages.map(record => [record.path, record]));
  return targets.flatMap(target => {
    const entry = records.get(target.path);
    const url = absoluteUrl(target.path);
    if (sources.has(target.path) || !isSitemapEligible(target.path, entry?.fields, siteOrigin)) return [];
    const modified = entry?.updatedAt || target.modified;
    return [{ url, lastModified: modified && Number.isFinite(Date.parse(modified)) ? modified : undefined }];
  });
}
