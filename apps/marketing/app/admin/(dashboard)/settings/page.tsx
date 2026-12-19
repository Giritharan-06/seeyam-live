import SettingsPanel from "../../../../../../app/admin/(dashboard)/settings/SettingsPanel";
import { prisma } from "@/lib/db";
import { getSession, hasSecureAdminConfiguration } from "@/lib/auth";
import { emailSettings, emailSettingsKey } from "@/lib/lead-email-settings";
import { readSeo } from "@/lib/seo-store";
import { notFound } from "next/navigation";
import { Prisma } from "@prisma/client";

export default async function Settings() {
  if ((await getSession())?.role !== "ADMIN") notFound();
  const [email, about, seo, published] = await Promise.all([
    prisma.siteSetting.findUnique({where:{key:emailSettingsKey}}),
    prisma.cmsDocument.findUnique({where:{kind_id:{kind:"about",id:"page"}},select:{published:true}}),
    readSeo(),
    prisma.cmsDocument.count({where:{published:{not:Prisma.DbNull}, withdrawn:false}}),
  ]);
  const delivery = emailSettings(email?.value);
  const publishedAbout = about?.published as {videoEnabled?: string; videoUrl?: string} | null;
  const cmsAboutVideo = publishedAbout?.videoEnabled === "true" || publishedAbout?.videoEnabled === "false"
    ? publishedAbout.videoEnabled === "true" && Boolean(publishedAbout.videoUrl) : undefined;
  const googleAccount = Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY);
  const cloudMedia = Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
  const items = [
    ["Publishing", `${published} published documents`, process.env.CMS_PUBLIC_ORIGIN && process.env.CMS_REVALIDATION_SECRET ? "Public refresh configured" : "Public refresh setup required"],
    ["SEO defaults", seo?.robots ? "Custom robots rules saved" : "Default robots rules", `${seo?.pages.length ?? 0} saved page overrides`],
    ["Lead email", delivery.digest ? `Daily digest at ${delivery.time} Chennai time` : "Daily digest off", `${delivery.recipients.length} saved recipients · ${process.env.RESEND_API_KEY && process.env.LEAD_DIGEST_FROM ? "Sender configured" : "Sender setup required"}`],
    ["Google integrations", googleAccount && process.env.GA4_PROPERTY_ID ? "GA4 report configured" : "GA4 report setup required", googleAccount && process.env.GSC_SITE_URL ? "Search Console configured" : "Search Console setup required"],
    ["Image storage", cloudMedia ? "Cloud image storage configured" : process.env.VERCEL ? "Cloud image storage setup required" : "Local image storage", "JPEG, PNG and WebP · 4 MB maximum"],
    ["Account protection", hasSecureAdminConfiguration ? "Marketing sign-in configured" : "Marketing sign-in setup required", "Marketing and Client use separate sessions. Publishing and security events are available in Audit Logs."],
  ];
  return <SettingsPanel cmsAboutVideo={cmsAboutVideo} overview={<section aria-labelledby="configuration" className="space-y-3 rounded-xl border border-orange-200 bg-white p-5">
    <h2 id="configuration" className="text-xl font-bold">System configuration</h2>
    <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {items.map(([label, status, details]) => <div key={label} className="min-w-0 rounded-xl border border-indigo-100 bg-slate-50 p-4">
        <dt className="text-sm font-bold text-indigo-800">{label}</dt>
        <dd className="mt-2 font-semibold text-slate-900">{status}</dd>
        <dd className="mt-1 text-sm leading-relaxed text-slate-600">{details}</dd>
      </div>)}
    </dl>
  </section>} />;
}
