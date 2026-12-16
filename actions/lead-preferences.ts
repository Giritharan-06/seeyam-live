"use server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { leadAccess } from "@/lib/lead-access";
import { z } from "zod";
import { emailSettingsKey, emailSettingsSchema } from "@/lib/lead-email-settings";
import { deliverLeadMail, mailConfigured } from "@/lib/lead-email";
import { randomUUID } from "node:crypto";

async function marketingAdmin() {
  return process.env.SEEYAM_PORTAL === "marketing" && (await getSession())?.role === "ADMIN";
}

export async function saveLeadPreferences(_previous: string, form: FormData) {
  if (!await marketingAdmin()) return "Marketing administrator access is required.";
  const recipients = [...new Set(String(form.get("recipients") || "").toLowerCase().split(/[\s,;]+/).filter(Boolean))];
  const parsed = emailSettingsSchema.safeParse({
    recipients, instant:form.has("instant"),digest:form.has("digest"),time:form.get("time"),
    includeNames:form.has("includeNames"),includeCourses:form.has("includeCourses"),includeSources:form.has("includeSources"),
  });
  if (!parsed.success) return "Enter up to 10 valid recipient addresses and a delivery time. Enabled emails require a recipient.";
  try {
    await prisma.siteSetting.upsert({where:{key:emailSettingsKey},create:{key:emailSettingsKey,value:parsed.data},update:{value:parsed.data}});
    revalidatePath("/admin/email-automation");
    return "Email preferences saved.";
  } catch { return "Could not save preferences."; }
}

export async function testLeadEmail(_previous: string, form: FormData) {
  if (!await marketingAdmin()) return "Marketing administrator access is required.";
  if (!mailConfigured()) return "Configure a verified Resend sender first.";
  const recipient = z.string().trim().email().max(254).safeParse(form.get("recipient"));
  if (!recipient.success) return "Enter a valid test address.";
  try {
    const id = "lead-test-"+randomUUID();
    await prisma.leadMail.create({data:{id,kind:"test",payload:{
      to:[recipient.data],subject:"SEEYAM email delivery test",text:"This is a test from SEEYAM Email Automation.",
    }}});
    const result = await deliverLeadMail(id,true);
    revalidatePath("/admin/email-automation");
    return result;
  } catch { return "Could not send the test message."; }
}

export async function retryLeadEmail(_previous: string, form: FormData) {
  if (!await marketingAdmin()) return "Marketing administrator access is required.";
  const id = String(form.get("id") || "");
  if (!/^lead-(digest|alert|test)-[a-z0-9-]{1,80}$/i.test(id)) return "Choose a delivery record.";
  try {
    const result = await deliverLeadMail(id,true);
    revalidatePath("/admin/email-automation");
    return result;
  } catch { return "Could not retry delivery."; }
}

export async function scheduleFollowUp(form: FormData) {
  if (!(await getSession())) throw new Error("Sign in required");
  const id = String(form.get("id"));
  await leadAccess("edit", id);
  const date = String(form.get("date") || "");
  if (date && !z.string().date().safeParse(date).success) throw new Error("Invalid date");
  await prisma.lead.findUniqueOrThrow({where:{id},select:{id:true}});
  const key = "leadFollowUp:" + id;
  if (date) await prisma.siteSetting.upsert({where:{key},create:{key,value:date},update:{value:date}});
  else await prisma.siteSetting.deleteMany({where:{key}});
  revalidatePath("/admin/leads/follow-ups");
}
