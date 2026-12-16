import { z } from "zod";

export const emailSettingsKey = "dailyLeadEmail";
export const emailSettingsSchema = z.object({
  recipients: z.array(z.string().email().max(254)).max(10),
  instant: z.boolean(),
  digest: z.boolean(),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  includeNames: z.boolean(),
  includeCourses: z.boolean(),
  includeSources: z.boolean(),
}).refine(settings => !(settings.instant || settings.digest) || settings.recipients.length > 0,
  "Add at least one recipient before enabling delivery.");
export type LeadEmailSettings = z.infer<typeof emailSettingsSchema>;

export function emailSettings(value: unknown): LeadEmailSettings {
  const stored = value as {email?:string;enabled?:boolean} | null;
  const defaults = {
    recipients: stored?.email && z.string().email().safeParse(stored.email).success ? [stored.email] : [],
    instant:false, digest:stored?.enabled === true, time:"00:05",
    includeNames:true, includeCourses:true, includeSources:true,
  };
  const parsed = emailSettingsSchema.safeParse({...defaults, ...stored});
  return parsed.success ? parsed.data : {...defaults,digest:false};
}

export function digestDay(now: Date, time: string) {
  const dayMs = 86_400_000;
  const localTime = +now + 330 * 60_000;
  const local = new Date(localTime).toISOString();
  // If today's send time is still ahead, retry the latest completed send window.
  const daysBack = local.slice(11, 16) < time ? 2 : 1;
  const day = new Date(localTime - daysBack * dayMs).toISOString().slice(0, 10);
  const start = new Date(day + "T00:00:00+05:30");
  return { day, start, end: new Date(+start + dayMs) };
}
