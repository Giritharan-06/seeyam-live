import type { MarketingSettings } from "./marketing-settings";

export const trackingPreferenceKey = "seeyam-tracking-preferences-v1";
export const openTrackingPreferencesEvent = "seeyam:privacy";
export type TrackingConsent = {analytics:boolean;marketing:boolean};
export type GoogleTag = {mode:"gtm"|"direct";id:string};
type MetaCommand = ((...args:unknown[])=>void) & {
  callMethod?:(...args:unknown[])=>void; queue?:unknown[][]; loaded?:boolean; version?:string; push?:(...args:unknown[])=>void;
};
type ClarityCommand = ((...args:unknown[])=>void) & { q?:unknown[][] };
type TrackingWindow = Window & {
  dataLayer?: unknown[]; fbq?:MetaCommand; _fbq?:MetaCommand; clarity?:ClarityCommand;
};
const denied = {analytics:false,marketing:false};
let consent = denied;
let google: GoogleTag | null = null;
let pixel: MarketingSettings | null = null;
let gaStarted = false;
let metaStarted = false;
let clarityConsent: boolean | undefined;
let lastGooglePath = "";
let lastMetaPath = "";
let lastContact = {key:"",at:0};
const sentLeads = new Set<string>();

export function applyPrivacy(settings:TrackingConsent, tag:GoogleTag|null, tracking:MarketingSettings, remoteScripts:boolean, clarityId:string|null=null) {
  consent=settings;
  google=tag;
  pixel=tracking.pixelEnabled ? tracking : null;
  const browser=window as TrackingWindow;
  const storage={ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:settings.analytics?"granted":"denied"};
  if(!gaStarted && settings.analytics && tag){
    browser.dataLayer ??= [];
    googleCommand("consent","default",{...storage,analytics_storage:"denied"});
    googleCommand("consent","update",storage);
    if(tag.mode==="gtm"){
      browser.dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"});
      if(remoteScripts) appendScript("seeyam-google-tracking","https://www.googletagmanager.com/gtm.js?id="+tag.id);
    }else{
      googleCommand("js",new Date());
      googleCommand("config",tag.id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});
      if(remoteScripts) appendScript("seeyam-google-tracking","https://www.googletagmanager.com/gtag/js?id="+tag.id);
    }
    gaStarted=true;
  }else if(gaStarted){
    googleCommand("consent","update",storage);
  }
  if(!metaStarted && settings.marketing && pixel){
    if(!browser.fbq){
      const command:MetaCommand=(...args)=>{
        if(command.callMethod)command.callMethod(...args);
        else command.queue?.push(args);
      };
      command.queue=[];command.loaded=true;command.version="2.0";command.push=command;
      browser.fbq=browser._fbq=command;
    }
    browser.fbq("consent","grant");
    browser.fbq("set","autoConfig",false,pixel.pixelId);
    browser.fbq("init",pixel.pixelId);
    if(remoteScripts) appendScript("seeyam-meta-pixel","https://connect.facebook.net/en_US/fbevents.js");
    metaStarted=true;
  }else if(metaStarted){
    browser.fbq?.("consent",settings.marketing?"grant":"revoke");
  }
  if (remoteScripts && clarityId && (settings.analytics || clarityConsent !== undefined) && clarityConsent !== settings.analytics) {
    const clarity: ClarityCommand = browser.clarity ?? ((...args) => {
      (clarity.q ??= []).push(args);
    });
    browser.clarity = clarity;
    clarity("consentv2", { ad_Storage: "denied", analytics_Storage: settings.analytics ? "granted" : "denied" });
    if (settings.analytics) appendScript("seeyam-microsoft-clarity", "https://www.clarity.ms/tag/" + clarityId);
    clarityConsent = settings.analytics;
  }
}

function appendScript(id:string,src:string){
  if(document.getElementById(id))return;
  const script=document.createElement("script");
  script.id=id;script.async=true;script.src=src;
  document.head.appendChild(script);
}
function googleCommand(...args:unknown[]){
  // Google consumes argument objects from the same data layer as gtag.js.
  function push(this:void) {(window as TrackingWindow).dataLayer?.push(arguments);}
  (push as (...input:unknown[])=>void)(...args);
}
function safePath(path:string) {
  return /^\/(?:[a-z\d_-]+\/)*[a-z\d_-]*$/i.test(path) && path.length<=150 && !/[a-f\d]{16,}/i.test(path) ? path : "/";
}
function event(name:string,params:Record<string,string>){
  if(!consent.analytics || !google)return;
  const browser=window as TrackingWindow;
  if(google.mode==="gtm") browser.dataLayer?.push({event:name==="page_view"?"seeyam_page_view":name,...params});
  else googleCommand("event",name,params);
}
function meta(name:MarketingSettings["pixelEvents"][number],params:Record<string,string>={},id?:string){
  if(!consent.marketing || !pixel?.pixelEvents.includes(name))return;
  const tracking=(window as TrackingWindow).fbq;
  if(id) tracking?.("trackSingle",pixel.pixelId,name,params,{eventID:id});
  else tracking?.("trackSingle",pixel.pixelId,name,params);
}
export function trackRoute(path:string) {
  const page=safePath(path);
  const course=page.startsWith("/courses/") || page.endsWith("-course-in-chennai");
  if(consent.analytics && google && lastGooglePath!==page){
    lastGooglePath=page;
    event("page_view",{page_path:page,page_location:new URL(page,window.location.origin).href});
  }
  if(consent.marketing && pixel && lastMetaPath!==page){
    lastMetaPath=page;
    meta("PageView");
    if(course)meta("ViewContent",{content_type:"course"});
  }
}
export function trackContact(channel:"phone"|"whatsapp"){
  const page=safePath(window.location.pathname);
  const key=channel+":"+page;
  const now=Date.now();
  if(lastContact.key===key && now-lastContact.at<750)return;
  lastContact={key,at:now};
  event("contact_click",{contact_channel:channel,page_path:page});
  meta("Contact",{contact_channel:channel});
}
export function trackLead(receipt:string|undefined,reason:string) {
  if(!receipt || sentLeads.has(receipt))return;
  sentLeads.add(receipt);
  const page_path=safePath(window.location.pathname);
  event("generate_lead",{form_type:reason,page_path});
  if(reason==="DEMO_VIDEO")event("demo_request_success",{page_path});
  meta("Lead",{},receipt);
}
export function readTrackingPreference():TrackingConsent|null{
  try{
    const value=JSON.parse(localStorage.getItem(trackingPreferenceKey) || "null");
    return typeof value?.analytics==="boolean" && typeof value?.marketing==="boolean" ? value : null;
  }catch{return null;}
}
