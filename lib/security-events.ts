import "server-only";
import { createHmac, randomInt, randomUUID } from "node:crypto";
import { isIP } from "node:net";
import { headers } from "next/headers";
import { prisma } from "./db";

const windowMs = 15 * 60 * 1000;
const scope = process.env.SEEYAM_PORTAL || "legacy";

export async function allowedRequest(kind: string, subject: string, limit: number) {
  const secret = process.env.RATE_LIMIT_SECRET ||
    (!process.env.VERCEL && process.env.DATABASE_URL?.match(/@(?:localhost|127\.0\.0\.1|\[::1\])[:/]/) ? "seeyam-loopback-preview" : "");
  if (!secret || (process.env.VERCEL && secret.length < 32) || !prisma) throw new Error("Request protection is unavailable.");

  const now = Date.now();
  const key = `requestLimit:${scope}:${kind}:${createHmac("sha256", secret).update(subject).digest("hex")}`;
  const value = JSON.stringify({ count: 1, expiresAt: now + windowMs });
  const rows = await prisma.$queryRaw<{ key: string }[]>`
    INSERT INTO public.site_settings (key, value) VALUES (${key}, ${value}::jsonb)
    ON CONFLICT (key) DO UPDATE SET value = CASE
      WHEN (site_settings.value->>'expiresAt')::bigint <= ${now} THEN EXCLUDED.value
      ELSE jsonb_set(site_settings.value, '{count}', to_jsonb((site_settings.value->>'count')::int + 1)) END
    WHERE (site_settings.value->>'expiresAt')::bigint <= ${now}
       OR (site_settings.value->>'count')::int < ${limit}
    RETURNING key`;

  if (randomInt(100) === 0) {
    await prisma.$executeRaw`
      DELETE FROM public.site_settings
      WHERE key IN (SELECT key FROM public.site_settings WHERE key LIKE 'requestLimit:%'
        AND (value->>'expiresAt')::bigint < ${now - 86_400_000} LIMIT 500)
        AND (value->>'expiresAt')::bigint < ${now - 86_400_000}`
      .catch(() => console.error("[security] rate-limit cleanup failed"));
  }
  return rows.length === 1;
}

export async function allowedNetwork(kind: string, limit: number) {
  if (!process.env.VERCEL) return true;
  const address = (await headers()).get("x-vercel-forwarded-for")?.trim();
  return address && isIP(address) ? allowedRequest(kind, address, limit) : true;
}

type AuditAction = "Signed in" | "Uploaded image" | "Updated video settings";
const auditPrefix = "securityAudit:";

export async function recordSecurityEvent(action: AuditAction, actor: string) {
  const at = new Date().toISOString();
  await prisma.siteSetting.create({data:{
    key: `${auditPrefix}${at}:${randomUUID()}`,
    value: { action, actor, at, portal: scope },
  }}).catch(() => console.error("[security] audit event write failed", {action, portal:scope}));
}

export async function securityEvents() {
  const records = await prisma.siteSetting.findMany({
    where: { key: { startsWith: auditPrefix } }, orderBy: { key: "desc" }, take: 100,
  });
  return records.flatMap(({value}) => {
    if (!value || Array.isArray(value) || typeof value !== "object") return [];
    const { at, action, actor, portal } = value;
    return typeof at === "string" && typeof action === "string" && typeof actor === "string" && typeof portal === "string"
      ? [{ at, action, actor, portal }] : [];
  });
}
