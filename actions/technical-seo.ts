"use server";

import { revalidatePath } from "next/cache";
import { cmsAdmin } from "@/lib/cms/store";
import { refreshPublicContent } from "@/lib/cms/refresh";
import { getSeoTargets } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { publicPath } from "@/lib/seo-fields";
import { keywordMapping, redirectKey, redirectRule, validRedirectGraph, type RedirectRule } from "@/lib/technical-seo";
import { auditPublicPages, auditSnapshotKey } from "@/lib/seo-audit";

export async function saveKeyword(_prior:string,form:FormData) {
  await cmsAdmin();
  const path = publicPath.safeParse(form.get("path"));
  const value = keywordMapping.safeParse(Object.fromEntries(form));
  if (!path.success || !value.success) return "Check keyword length and search intent.";
  if (!(await getSeoTargets()).some(page=>page.path===path.data)) return "Choose a known public page.";
  const key = "seoKeyword:"+path.data;
  await prisma.siteSetting.upsert({where:{key},create:{key,value:value.data},update:{value:value.data}});
  revalidatePath("/admin/keywords");
  return "Keyword mapping saved.";
}

export async function saveRedirect(_prior:string,form:FormData) {
  await cmsAdmin();
  const from = publicPath.safeParse(form.get("from"));
  const deleting = form.get("operation")==="delete";
  const parsed = redirectRule.safeParse({from:form.get("from"),to:form.get("to"),status:Number(form.get("status"))});
  if (!from.success || (!deleting && !parsed.success)) return "Enter site-relative source and destination paths and choose 301 or 302.";
  if (!deleting && parsed.success && !(await getSeoTargets()).some(page=>page.path===parsed.data.to))
    return "Choose an existing public destination.";
  const changed = await prisma.$transaction(async tx=>{
    await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtextextended(${redirectKey},0))`;
    const row = await tx.siteSetting.findUnique({where:{key:redirectKey}});
    const rules = ((row?.value ?? []) as unknown as RedirectRule[]).filter(rule=>rule.from!==from.data);
    if (!deleting && parsed.success) rules.push(parsed.data);
    if (rules.length>250 || !validRedirectGraph(rules)) return false;
    await tx.siteSetting.upsert({where:{key:redirectKey},create:{key:redirectKey,value:rules},update:{value:rules}});
    return true;
  });
  if (!changed) return "Redirect chains and loops are blocked. Choose the final destination. Limit 250 redirects.";
  const refreshed = await refreshPublicContent();
  revalidatePath("/admin/technical-seo");
  return refreshed===false ? "Redirects saved. Immediate public cache refresh failed." : "Redirects saved.";
}

export async function runSeoAudit(_prior:string,form:FormData) {
  await cmsAdmin();
  const targets = await getSeoTargets();
  const offset = Math.max(0,Math.min(targets.length-1,Number(form.get("offset")) || 0));
  const paths = targets.slice(offset,offset+8).map(target=>target.path);
  try {
    const value = await auditPublicPages(paths);
    await prisma.siteSetting.upsert({where:{key:auditSnapshotKey},create:{key:auditSnapshotKey,value},update:{value}});
    revalidatePath("/admin/seo-audit");
    return "Audit saved for "+paths.length+" pages.";
  } catch { return "Audit could not reach the configured public website."; }
}

export async function reviewSeoIssue(_prior:string,form:FormData) {
  await cmsAdmin();
  const id=String(form.get("id") || "");
  const issueState=form.get("state");
  if (!/^[0-9a-f]{24}$/.test(id) || !["open","reviewed","fixed"].includes(String(issueState))) return "Invalid finding or status.";
  const snapshot=await prisma.siteSetting.findUnique({where:{key:auditSnapshotKey}});
  const state=snapshot?.value as {findings?:{id:string}[]}|null;
  if (!state?.findings?.some(issue=>issue.id===id)) return "Finding no longer appears in the latest audit.";
  const key="seoAuditReview:"+id;
  const value=String(issueState);
  await prisma.siteSetting.upsert({where:{key},create:{key,value},update:{value}});
  revalidatePath("/admin/seo-audit");
  return "Finding updated.";
}
