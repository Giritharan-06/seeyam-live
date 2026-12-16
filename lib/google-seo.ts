import "server-only";
import { googleToken } from "./google-auth";
import { unstable_cache } from "next/cache";
import { SITE_ORIGIN } from "./site-url";

type Result<T> = {ok:true; data:T} | {ok:false; message:string};
type SearchRow = {keys?:string[]; clicks:number; impressions:number; ctr:number; position:number};
const property = () => process.env.GSC_SITE_URL?.trim();
const scope="https://www.googleapis.com/auth/webmasters.readonly";

export function googleError(status:number) {
  if(status===429) return "Google API quota reached. Try again later.";
  if(status===401 || status===403) return "Google denied access. Check the API configuration and property permission.";
  return "Google API returned HTTP "+status+".";
}
async function googlePost(url:string, payload:object, credential?:string) {
  const response=await fetch(url,{method:"POST",headers:{"content-type":"application/json",...(credential?{Authorization:"Bearer "+credential}:{})},
    body:JSON.stringify(payload),signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw Error(googleError(response.status));
  return response.json();
}
function message(error:unknown) {
  const value=error instanceof Error ? error.message : "";
  return /^(Google |Configure )/.test(value) ? value : "Google could not be reached. Check the configuration and try again.";
}

const search = unstable_cache(async (site:string,startDate:string,endDate:string,dimension:"query"|"page"|"date")=>{
  const token=await googleToken(scope);
  const api="https://searchconsole.googleapis.com/webmasters/v3/sites/"+encodeURIComponent(site)+"/searchAnalytics/query";
  const result=await googlePost(api,{startDate,endDate,dimensions:[dimension],rowLimit:dimension==="date"?90:50,type:"web",dataState:"final"},token);
  return (result.rows || []) as SearchRow[];
},["gsc-performance-v1"],{revalidate:3600});

export async function searchReport(start:string,end:string,dimension:"query"|"page"|"date"):Promise<Result<SearchRow[]>> {
  const site=property();
  if(!site || !process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || !process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY)
    return {ok:false,message:"Configure the verified Search Console property and Google service account to load real search data."};
  try { return {ok:true,data:await search(site,start,end,dimension)}; }
  catch(error){return {ok:false,message:message(error)};}
}

const inspect = unstable_cache(async (site:string,path:string)=>{
  const url=new URL(path,SITE_ORIGIN).href;
  const result=await googlePost("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect",
    {siteUrl:site,inspectionUrl:url,languageCode:"en"},await googleToken(scope));
  const data=result.inspectionResult?.indexStatusResult;
  return {verdict:String(data?.verdict || "UNKNOWN"),coverage:String(data?.coverageState || ""),lastCrawl:String(data?.lastCrawlTime || ""),googleCanonical:String(data?.googleCanonical || "")};
},["gsc-url-inspection-v1"],{revalidate:21600});

export async function inspectIndexing(path:string) {
  const site=property();
  if(!site)return {ok:false as const,message:"Configure the verified Search Console property first."};
  try {return {ok:true as const,data:await inspect(site,path)};} catch(error){return {ok:false as const,message:message(error)};}
}

const performance = unstable_cache(async (target:string,strategy:"mobile"|"desktop")=>{
  const psiKey=process.env.GOOGLE_PAGESPEED_API_KEY;
  if(!psiKey)throw Error("Configure a PageSpeed Insights API key.");
  const query=new URLSearchParams({url:target,strategy,category:"performance",key:psiKey});
  const response=await fetch("https://www.googleapis.com/pagespeedonline/v5/runPagespeed?"+query,{signal:AbortSignal.timeout(45000)});
  if(!response.ok)throw Error(googleError(response.status));
  const data=await response.json();
  const lighthouse=data.lighthouseResult;
  const lab={score:typeof lighthouse?.categories?.performance?.score==="number"?Math.round(lighthouse.categories.performance.score*100):null,
    lcp:lighthouse?.audits?.["largest-contentful-paint"]?.numericValue ?? null,cls:lighthouse?.audits?.["cumulative-layout-shift"]?.numericValue ?? null};
  const key=process.env.GOOGLE_CRUX_API_KEY;
  const metrics=["largest_contentful_paint","interaction_to_next_paint","cumulative_layout_shift"];
  let field:{lcp:number|null;inp:number|null;cls:number|null} | null=null;
  let fieldNote=key?"CrUX reported no eligible URL data for this device.":"Configure a CrUX API key for field measurements.";
  if(key) {
    try {
      const result=await googlePost("https://chromeuxreport.googleapis.com/v1/records:queryRecord?"+new URLSearchParams({key}),
        {url:target, formFactor:strategy==="mobile"?"PHONE":"DESKTOP", metrics});
      const measured=result.record?.metrics;
      if(measured) {
        const metric=(name:string)=>{const value=measured[name]?.percentiles?.p75;return value===undefined?null:Number(value);};
        field={lcp:metric(metrics[0]),inp:metric(metrics[1]),cls:metric(metrics[2])};
      }
    } catch(error){if(!(error instanceof Error && error.message.includes("HTTP 404")))fieldNote=message(error);}
  }
  return {lab,field,fieldNote};
},["google-web-vitals-v1"],{revalidate:86400});

export async function webVitals(path:string,strategy:"mobile"|"desktop") {
  try {return {ok:true as const,data:await performance(new URL(path,SITE_ORIGIN).href,strategy)};}
  catch(error){return {ok:false as const,message:message(error)};}
}
