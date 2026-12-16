import CampaignCapture from "@/components/CampaignCapture";
import "./public-palette.css";
import TrackingPreferences from "@/components/TrackingPreferences";
import { readMarketingSettings } from "@/lib/marketing-store";
import type { GoogleTag } from "@/lib/tracking-client";
import {GlobalStructuredData} from "@/components/StructuredData";
import { getCatalog } from "@/lib/public-catalog";
import PublicShell from "@/components/PublicShell";
import DynamicThemeProvider from "@/components/DynamicThemeProvider";
import { LeadModalProvider } from "@/components/LeadModalContext";
import { PlatformDataProvider } from "@/components/PlatformDataContext";



export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [catalog,marketing]=await Promise.all([getCatalog(),readMarketingSettings()]);
  const gtm=process.env.NEXT_PUBLIC_GTM_ID ?? (catalog.settings.seo_gtm_id || "GTM-KXFWBNGH");
  const ga=process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? catalog.settings.seo_ga_id ?? "";
  const direct=process.env.NEXT_PUBLIC_GOOGLE_TAG_MODE==="direct" || !gtm;
  const tag:GoogleTag|null=direct ? (/^G-[A-Z0-9]+$/.test(ga)?{mode:"direct",id:ga}:null)
    : (/^GTM-[A-Z0-9]+$/.test(gtm)?{mode:"gtm",id:gtm}:null);
  const clarityProject = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID ?? "ztl8igs1q9";
  return (
    <PlatformDataProvider initial={catalog}>
      <TrackingPreferences tag={tag} settings={marketing} clarityId={/^[a-z0-9]+$/i.test(clarityProject) ? clarityProject : null} allowLocal={process.env.SEEYAM_LOCAL_TRACKING==="1"} />
      <GlobalStructuredData catalog={catalog}/>
      <DynamicThemeProvider>
        <LeadModalProvider>
          <PublicShell><CampaignCapture />{children}</PublicShell>
        </LeadModalProvider>
      </DynamicThemeProvider>
    </PlatformDataProvider>
  );
}
