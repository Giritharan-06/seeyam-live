"use server";

import { revalidatePath } from "next/cache";
import { getSession, hasSecureAdminConfiguration } from "@/lib/auth";
import { db, prisma } from "@/lib/db";
import { HeroMediaSettings } from "@/lib/mock-data";
import { ActionResult } from "./leads";
import { extractYoutubeId } from "@/lib/utils";
import { z } from "zod";
import { recordSecurityEvent } from "@/lib/security-events";
import { refreshPublicContent } from "@/lib/cms/refresh";

const mediaSettings = z.object({
  youtubeUrl: z.string().trim().max(500).refine(url => !url || Boolean(extractYoutubeId(url)), "Enter a valid HTTPS YouTube video URL or clear the field."),
  title: z.string().trim().max(180),
  subtitle: z.string().trim().max(500),
  badge: z.string().trim().max(100),
  showOnAbout: z.boolean(),
}).partial();

export async function getHeroMedia(): Promise<HeroMediaSettings> {
  return await db.getHeroMedia();
}

export async function updateHeroMedia(
  data: Partial<HeroMediaSettings>
): Promise<ActionResult<HeroMediaSettings>> {
  try {
    const session = await getSession();
    if (process.env.SEEYAM_PORTAL !== "marketing" || !hasSecureAdminConfiguration || session?.role !== "ADMIN") return { success: false, message: "Please sign in with an authorized staff account." };
    const about = await prisma.cmsDocument.findUnique({where:{kind_id:{kind:"about",id:"page"}},select:{published:true}});
    const published = about?.published as {videoEnabled?:string} | null;
    if (published?.videoEnabled === "true" || published?.videoEnabled === "false") {
      return {success:false,message:"Update the video in Website Content → About us and publish the revision."};
    }
    const parsed = mediaSettings.safeParse(data);
    if (!parsed.success) return { success: false, message: parsed.error.issues[0].message };
    const updated = await db.updateHeroMedia(parsed.data);
    await recordSecurityEvent("Updated video settings", session.id);
    revalidatePath("/", "layout");
    revalidatePath("/admin/settings");
    const refreshed = await refreshPublicContent();

    return {
      success: true,
      message: refreshed === false ? "Video settings saved. The Public refresh did not respond yet." : "Video settings saved.",
      data: updated,
    };
  } catch {
    console.error("[media] video settings update failed");
    return {
      success: false,
      message: "Failed to update hero video settings.",
    };
  }
}
