"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { cmsAdmin } from "@/lib/cms/store";
import { refreshPublicContent } from "@/lib/cms/refresh";
import { prisma } from "@/lib/db";
import { marketingSettingsKey, marketingSettingsSchema, marketingTag } from "@/lib/marketing-settings";

export async function saveMarketingSettings(_previous:string,form:FormData) {
  try { await cmsAdmin(); } catch { return "Marketing administrator access is required."; }
  const settings=marketingSettingsSchema.safeParse({
    pixelId:form.get("pixelId"),pixelEnabled:form.has("pixelEnabled"),pixelEvents:[...new Set(form.getAll("pixelEvent"))],
  });
  if(!settings.success)return "Enter a numeric Pixel ID and select at least one event when enabling the Pixel.";
  try{
    const key=marketingSettingsKey;
    await prisma.siteSetting.upsert({where:{key},create:{key,value:settings.data},update:{value:settings.data}});
    revalidateTag(marketingTag);
    revalidatePath("/admin/marketing-settings");
    const refreshed=await refreshPublicContent();
    return refreshed===false?"Settings saved. Immediate Public refresh failed.":"Marketing settings saved.";
  }catch{return "Could not save marketing settings.";}
}
