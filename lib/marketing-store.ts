import "server-only";
import { unstable_cache } from "next/cache";
import { prisma } from "./db";
import { defaultMarketingSettings, marketingSettingsKey, marketingSettingsSchema, marketingTag } from "./marketing-settings";

const load = unstable_cache(async()=>{
  const row=await prisma.siteSetting.findUnique({where:{key:marketingSettingsKey}});
  return marketingSettingsSchema.safeParse(row?.value).data ?? defaultMarketingSettings;
},["marketing-settings-v1"],{tags:[marketingTag],revalidate:60});

export async function readMarketingSettings() {
  try {return await load();}
  catch {return defaultMarketingSettings;}
}
