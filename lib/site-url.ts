/**
 * Public production origin used by canonical links, Open Graph metadata and
 * Schema.org. Keep this in one place so search engines never receive a stale
 * hostname for a live page.
 */
export const SITE_ORIGIN = "https://seeyam.in";

export const absoluteSiteUrl = (path = "/") => new URL(path, SITE_ORIGIN).href;

const standalonePortal = process.env.SEEYAM_PORTAL === "admin" || process.env.SEEYAM_PORTAL === "marketing";
const configuredPublicSite = process.env.NODE_ENV === "development"
  ? "http://127.0.0.1:3010/"
  : process.env.NEXT_PUBLIC_SITE_URL || SITE_ORIGIN;
export const publicWebsiteHref = standalonePortal ? configuredPublicSite : "/";
