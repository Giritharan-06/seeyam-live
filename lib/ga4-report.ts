import "server-only";
import { unstable_cache } from "next/cache";
import { googleToken } from "./google-auth";
import { googleError } from "./google-seo";

type ReportRow = {dimensionValues?:{value:string}[];metricValues?:{value:string}[]};
type Dataset = {rows?:ReportRow[];metadata?:{dataLossFromOtherRow?:boolean;subjectToThresholding?:boolean}};
type Report = {reports?:Dataset[]};
const trackedEvents=["contact_click","generate_lead","demo_request_success"];
const metric = (row:ReportRow|undefined,column:number) => {
  const value=row?.metricValues?.[column]?.value;
  const n=value===undefined ? NaN : Number(value);
  return Number.isFinite(n)?n:null;
};
const dimension = (row:ReportRow,column=0)=>row.dimensionValues?.[column]?.value || "(not set)";
const dimensions=(names:string[])=>names.map(name=>({name}));
const metrics=dimensions;

const load=unstable_cache(async (property:string,startDate:string,endDate:string)=>{
  const token=await googleToken("https://www.googleapis.com/auth/analytics.readonly");
  const dateRanges=[{startDate,endDate}];
  const requests=[
    {metrics:metrics(["totalUsers","sessions","screenPageViews"])},
    {dimensions:dimensions(["date"]),metrics:metrics(["totalUsers","sessions"]),orderBys:[{dimension:{dimensionName:"date"}}],limit:"90"},
    {dimensions:dimensions(["pagePath"]),metrics:metrics(["screenPageViews"]),orderBys:[{metric:{metricName:"screenPageViews"},desc:true}],limit:"20"},
    {dimensions:dimensions(["sessionSourceMedium"]),metrics:metrics(["sessions"]),orderBys:[{metric:{metricName:"sessions"},desc:true}],limit:"20"},
    {dimensions:dimensions(["eventName","pagePath"]),metrics:metrics(["eventCount"]),
      dimensionFilter:{filter:{fieldName:"eventName",inListFilter:{values:trackedEvents}}},limit:"5000"},
  ].map(request=>({...request,dateRanges}));
  const response=await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${property}:batchRunReports`,{
    method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},
    body:JSON.stringify({requests}),signal:AbortSignal.timeout(12000),
  });
  if(!response.ok)throw Error(googleError(response.status));
  const result=await response.json() as Report;
  if(result.reports?.length!==requests.length)throw Error("Google Analytics returned an incomplete report.");
  const [totals,daily,pages,sources,events]=result.reports;
  return {
    totals:{users:metric(totals.rows?.[0],0),sessions:metric(totals.rows?.[0],1),views:metric(totals.rows?.[0],2)},
    daily:(daily.rows || []).map(row=>({date:dimension(row),users:metric(row,0),sessions:metric(row,1)})),
    pages:(pages.rows || []).map(row=>({path:dimension(row),views:metric(row,0)})),
    sources:(sources.rows || []).map(row=>({source:dimension(row),sessions:metric(row,0)})),
    events:(events.rows || []).map(row=>({name:dimension(row),path:dimension(row,1),count:metric(row,0)})),
    limited:Boolean(result.reports.some(report=>report.metadata?.subjectToThresholding || report.metadata?.dataLossFromOtherRow)),
  };
},["see-yam-ga4-report-v1"],{revalidate:3600});

export type Ga4Report=Awaited<ReturnType<typeof load>>;
export async function readGa4(start:string,end:string) {
  const property=process.env.GA4_PROPERTY_ID?.trim();
  if(!property || !/^\d{4,20}$/.test(property) || !process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || !process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY)
    return {ok:false as const,message:"Configure a GA4 property ID and authorize the Google service account to load analytics."};
  try{return {ok:true as const,data:await load(property,start,end)};}
  catch(error){
    const message=error instanceof Error && /^Google /.test(error.message) ? error.message : "Analytics could not be loaded. Check the Google API configuration.";
    return {ok:false as const,message};
  }
}

export function analyticsInsights(report:Ga4Report) {
  const sessions=report.totals.sessions;
  if(report.limited || sessions===null || sessions<100 || !report.events.length)return [];
  const sum=(name:string,path?:string)=>report.events.filter(row=>row.name===name && (!path || path===row.path)).reduce((count,row)=>count+(row.count ?? 0),0);
  const leads=sum("generate_lead"), clicks=sum("contact_click");
  const insights:string[]=[];
  if(leads/sessions<0.02)insights.push(`${leads} confirmed lead events across ${sessions} sessions. Review the enquiry form and its placement on the pages with the most views.`);
  if(clicks>=20 && leads<clicks/5)insights.push(`${clicks} call or WhatsApp clicks and ${leads} website lead events. Check whether off-site conversations are being recorded in Leads.`);
  const candidate=report.pages.find(page=>(page.path.startsWith("/courses/") || page.path.endsWith("-course-in-chennai")) &&
    (page.views ?? 0)>=50 && sum("generate_lead",page.path)===0);
  if(candidate)insights.push(`${candidate.path} recorded ${candidate.views} views and zero lead events. Review its demo CTA and mobile form.`);
  return insights.slice(0,3);
}
