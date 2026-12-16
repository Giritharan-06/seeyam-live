"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { getSession, hasSecureAdminConfiguration } from "@/lib/auth";
import { publicPath, robotsFields, seoFields } from "@/lib/seo-fields";
import { getSeoTargets } from "@/lib/seo";
import { seoCacheTag, writeSeo } from "@/lib/seo-store";
import { refreshPublicContent } from "@/lib/cms/refresh";

async function canSave() {
  if (process.env.SEEYAM_PORTAL !== "marketing" || !hasSecureAdminConfiguration) return null;
  const user=await getSession();
  return user?.role==="ADMIN" ? user : null;
}

export async function savePageSeo(path: string, input: unknown) {
  const user=await canSave();
  if (!user) return { message: "A securely configured administrator session is required." };
  const fields = seoFields.safeParse(input);
  if (!publicPath.safeParse(path).success || !fields.success) {
    return { message: fields.success ? "Choose a public page." : fields.error.issues[0].message };
  }

  try {
    if (!(await getSeoTargets()).some(target => target.path === path)) return { message: "That public page is no longer available." };
    await writeSeo({ path, fields: fields.data },user.id);
    revalidateTag(seoCacheTag);
    revalidatePath(path);
    revalidatePath("/sitemap.xml");
    const refreshed=await refreshPublicContent();
    return { success: true, message: refreshed===false ? "SEO settings saved. Immediate Public refresh failed." : "SEO settings saved." };
  } catch {
    return { message: "SEO settings could not be saved. Check the database connection and try again." };
  }
}

export async function saveRobotsSeo(input: unknown) {
  const user=await canSave();
  if (!user) return { message: "A securely configured administrator session is required." };
  const robots = robotsFields.safeParse(input);
  if (!robots.success) return { message: "Enter up to 50 valid site-relative paths per list, one path per line." };
  try {
    await writeSeo({ robots: robots.data },user.id);
    revalidateTag(seoCacheTag);
    revalidatePath("/robots.txt");
    const refreshed=await refreshPublicContent();
    return { success: true, message: refreshed===false ? "Crawl rules saved. Immediate Public refresh failed." : "Crawl rules saved." };
  } catch {
    return { message: "Crawl rules could not be saved. Check the database connection and try again." };
  }
}
