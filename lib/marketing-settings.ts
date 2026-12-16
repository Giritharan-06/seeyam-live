import { z } from "zod";

export const pixelEvents = ["PageView","ViewContent","Contact","Lead"] as const;
export const marketingSettingsKey = "marketingTracking";
export const marketingTag = "marketing-tracking";
export const marketingSettingsSchema = z.object({
  pixelId:z.string().trim().regex(/^(?:\d{8,24})?$/),
  pixelEnabled:z.boolean(),
  pixelEvents:z.array(z.enum(pixelEvents)).max(4),
}).refine(value=>!value.pixelEnabled || Boolean(value.pixelId) && value.pixelEvents.length>0);
export type MarketingSettings = z.infer<typeof marketingSettingsSchema>;
export const defaultMarketingSettings:MarketingSettings = {pixelId:"",pixelEnabled:false,pixelEvents:[...pixelEvents]};
