/**
 * Public production origin used by canonical links, Open Graph metadata and
 * Schema.org. Keep this in one place so search engines never receive a stale
 * hostname for a live page.
 */
export const SITE_ORIGIN = "https://seeyam.in";

export const absoluteSiteUrl = (path = "/") => new URL(path, SITE_ORIGIN).href;
