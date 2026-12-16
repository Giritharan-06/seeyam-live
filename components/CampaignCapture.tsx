"use client";

import {useEffect} from "react";
import {usePathname} from "next/navigation";
import {campaignFields,cleanLandingPath,cleanReferrer,cleanUtm,type CampaignReceipt} from "@/lib/campaign-attribution";

let captured:CampaignReceipt | undefined;
export function leadAttribution():CampaignReceipt {
  const query=new URLSearchParams(window.location.search);
  const utm=cleanUtm(Object.fromEntries(campaignFields.map(key=>[key,query.get(key)])));
  if(!captured){
    const referrer=cleanReferrer(document.referrer);
    captured={landingPage:cleanLandingPath(window.location.pathname) || "/",referrer:referrer===window.location.origin?undefined:referrer,utm};
  }else if(Object.keys(utm).length && !Object.keys(captured.utm).length){
    captured={...captured,utm};
  }
  return captured;
}
export function attributedSource(source:string) {
  const {utm}=leadAttribution();
  return utm.utm_campaign ? source+" · Campaign: "+[utm.utm_source,utm.utm_campaign].filter(Boolean).join(" / ") : source;
}
export default function CampaignCapture() {
  const path=usePathname();
  useEffect(()=>{leadAttribution();},[path]);
  return null;
}
