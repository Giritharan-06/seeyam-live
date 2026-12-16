import "server-only";
import { z } from "zod";
import { prisma } from "./db";
import { publicPath } from "./seo-fields";

export const keywordMapping = z.object({
  primary:z.string().trim().max(100),
  secondary:z.string().trim().max(500),
  intent:z.enum(["informational","commercial","transactional","navigational"]),
  notes:z.string().trim().max(2500),
});
export const redirectRule = z.object({
  from:publicPath.refine(path=>path!=="/","Keep the homepage available."),
  to:publicPath,
  status:z.union([z.literal(301),z.literal(302)]),
});
export type RedirectRule = z.infer<typeof redirectRule>;
export const redirectKey = "seoRedirects";
export function validRedirectGraph(rules: RedirectRule[]) {
  const sources = new Set(rules.map(rule=>rule.from));
  return sources.size === rules.length && rules.every(rule=>!sources.has(rule.to));
}

export async function readRedirects(): Promise<RedirectRule[]> {
  const record = await prisma.siteSetting.findUnique({where:{key:redirectKey}});
  return z.array(redirectRule).safeParse(record?.value).data ?? [];
}

export async function readKeyword(path: string) {
  const record = await prisma.siteSetting.findUnique({where:{key:"seoKeyword:"+path}});
  return keywordMapping.safeParse(record?.value).data;
}

export async function recordMissingPage(path: string) {
  // Store paths and counts only, with a bounded daily inventory.
  if (!publicPath.safeParse(path).success || path.length>100 || /[a-f\d]{16,}/i.test(path)) return;
  const day = new Date().toISOString().slice(0,10);
  const prefix = "seoMissing:"+day+":";
  const key = prefix+path;
  try {
    await prisma.$executeRaw`
      INSERT INTO site_settings(key,value)
      SELECT ${key}, '1'::jsonb WHERE
        (SELECT count(*) FROM site_settings WHERE starts_with(key,${prefix})) < 200
        OR EXISTS (SELECT 1 FROM site_settings WHERE key=${key})
      ON CONFLICT (key) DO UPDATE SET value=to_jsonb((site_settings.value #>> '{}')::integer+1)
    `;
  } catch { /* missing-page handling remains available during DB outages */ }
}
