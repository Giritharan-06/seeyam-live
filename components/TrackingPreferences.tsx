"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { MarketingSettings } from "@/lib/marketing-settings";
import { applyPrivacy, openTrackingPreferencesEvent, readTrackingPreference, trackingPreferenceKey, trackContact, trackRoute, type GoogleTag, type TrackingConsent } from "@/lib/tracking-client";

export default function TrackingPreferences({tag,settings,clarityId,allowLocal}:{tag:GoogleTag|null;settings:MarketingSettings;clarityId:string|null;allowLocal:boolean}) {
  const path=usePathname();
  const [choice,setChoice]=useState<TrackingConsent|null>(null);
  const [editing,setEditing]=useState(false);
  const [loaded,setLoaded]=useState(false);
  const analyticsConfigured=Boolean(tag || clarityId);
  const configured=analyticsConfigured || settings.pixelEnabled;
  useEffect(()=>{
    const saved=readTrackingPreference();
    setChoice(saved);
    setEditing(!saved && configured);
    setLoaded(true);
    const open=()=>setEditing(true);
    window.addEventListener(openTrackingPreferencesEvent,open);
    return ()=>window.removeEventListener(openTrackingPreferencesEvent,open);
  },[configured]);
  const allowScripts=()=>allowLocal || !["localhost","127.0.0.1","[::1]"].includes(window.location.hostname);
  useEffect(()=>{
    if (!loaded) return;
    applyPrivacy(choice ?? {analytics:false,marketing:false},tag,settings,allowScripts(),clarityId);
    if(path)trackRoute(path);
  },[choice,tag,settings,clarityId,path,loaded]);
  useEffect(()=>{
    function contact(event:MouseEvent){
      const link=event.target instanceof Element ? event.target.closest("a[href]") : null;
      const href=link?.getAttribute("href") || "";
      if(href.startsWith("tel:"))trackContact("phone");
      else if(/^https:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//i.test(href))trackContact("whatsapp");
    }
    document.addEventListener("click",contact);
    return ()=>document.removeEventListener("click",contact);
  },[]);
  function save(next:TrackingConsent){
    applyPrivacy(next,tag,settings,allowScripts(),clarityId);
    setChoice(next);setEditing(false);
    try {
      localStorage.setItem(trackingPreferenceKey,JSON.stringify(next));
      // Retire previously loaded provider code when a visitor withdraws consent.
      if ((choice?.analytics && !next.analytics) || (choice?.marketing && !next.marketing)) window.location.reload();
    } catch { /* preferences remain in memory for this visit */ }
  }
  if(!loaded || !editing)return null;
  return <section data-enquiry-blocking-overlay aria-label="Tracking preferences" className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-xl space-y-3 rounded-2xl border border-orange-200 bg-white p-4 text-sm text-slate-900 shadow-xl sm:inset-x-6">
    <h2 className="text-base font-bold">Analytics and marketing preferences</h2>
    <p>{!configured ? "Optional tracking is disabled." : "Choose whether SEEYAM can measure site usage and advertising. You can change your choices on the Contact page."}</p>
    <form key={String(choice?.analytics)+String(choice?.marketing)} onSubmit={event=>{
      event.preventDefault();
      const data=new FormData(event.currentTarget);
      save({analytics:data.has("analytics"),marketing:data.has("marketing")});
    }} className="space-y-3">
      <div className="flex flex-wrap gap-4">
        {analyticsConfigured && <label><input type="checkbox" name="analytics" defaultChecked={choice?.analytics}/> Analytics</label>}
        {settings.pixelEnabled && <label><input type="checkbox" name="marketing" defaultChecked={choice?.marketing}/> Marketing</label>}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="rounded border px-3 py-2" onClick={()=>save({analytics:false,marketing:false})}>Reject optional tracking</button>
        <button className="rounded bg-orange-800 px-3 py-2 font-semibold text-white">Save preferences</button>
      </div>
    </form>
  </section>;
}
