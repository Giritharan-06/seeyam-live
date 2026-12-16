import { cmsAdmin } from "@/lib/cms/store";
import { getSeoTargets } from "@/lib/seo";
import { inspectIndexing, searchReport } from "@/lib/google-seo";

const date = (time:number) => new Date(time).toISOString().slice(0,10);
const day = 86400000;
export default async function Page({searchParams}:{searchParams:Promise<{path?:string;range?:string}>}){
  await cmsAdmin();
  const [params,targets]=await Promise.all([searchParams,getSeoTargets()]);
  const selected=targets.find(target=>target.path===params.path)?.path;
  const period=params.range==="90"?90:28;
  const endTime=Date.now()-3*day;
  const end=date(endTime),start=date(endTime-(period-1)*day);
  const [queries,pages,daily,indexing]=await Promise.all([
    searchReport(start,end,"query"),searchReport(start,end,"page"),searchReport(start,end,"date"),
    selected?inspectIndexing(selected):null,
  ]);
  const recentStart=date(endTime-6*day),previousStart=date(endTime-13*day);
  const dailyRows=daily.ok?daily.data:[];
  const previous=dailyRows.filter(row=>row.keys?.[0] && row.keys[0]>=previousStart && row.keys[0]<recentStart);
  const recent=dailyRows.filter(row=>row.keys?.[0] && row.keys[0]>=recentStart);
  const sum=(rows:typeof dailyRows)=>rows.reduce((total,row)=>total+row.impressions,0);
  const previousCount=sum(previous), recentCount=sum(recent);
  const warning=previous.length===7 && recent.length===7 && previousCount>=100 && recentCount<previousCount*0.7;
  return <main className="mx-auto max-w-6xl space-y-6 p-6">
    <h1 className="text-3xl font-bold">Search Console</h1>
    <p>Finalized Google Search data · {start} to {end}. Results show the leading rows Google makes available. Low-volume queries may be omitted.</p>
    <form className="flex flex-wrap items-end gap-3">
      <label>Reporting period <select className="rounded border p-2" name="range" defaultValue={period}><option value="28">28 days</option><option value="90">90 days</option></select></label>
      <label>Inspect indexing for <select className="rounded border p-2" name="path" defaultValue={selected || ""}><option value="">Choose a page</option>{targets.map(target=><option key={target.path}>{target.path}</option>)}</select></label><button className="rounded border px-3 py-2">View report</button>
    </form>
    {warning && <p role="status" className="rounded border border-amber-300 bg-amber-50 p-3">Search impressions fell from {previousCount} to {recentCount} between the last two complete seven-day periods. Review affected pages and indexing.</p>}
    {indexing && <section className="rounded border bg-white p-4"><h2 className="font-semibold">Indexing · {selected}</h2>
      {indexing.ok ? <dl><dt>Google verdict</dt><dd>{indexing.data.verdict} · {indexing.data.coverage || "No coverage message"}</dd><dt>Last crawl</dt><dd>{indexing.data.lastCrawl || "Unavailable"}</dd><dt>Google canonical</dt><dd className="break-all">{indexing.data.googleCanonical || "Unavailable"}</dd></dl> : <p role="status">{indexing.message}</p>}
    </section>}
    {[{label:"Queries",result:queries},{label:"Pages",result:pages}].map(({label,result})=><section key={label} className="overflow-x-auto rounded border bg-white p-4"><h2 className="text-xl font-semibold">{label}</h2>
      {!result.ok ? <p role="status">{result.message}</p> : result.data.length===0 ? <p>No rows were returned for this period.</p> : <table className="w-full text-left text-sm"><thead><tr>{[label,"Clicks","Impressions","CTR","Average position"].map(column=><th className="p-2" scope="col" key={column}>{column}</th>)}</tr></thead>
        <tbody>{result.data.map((row,index)=><tr className="border-t" key={index}><td className="break-all p-2">{row.keys?.[0]}</td><td>{row.clicks}</td><td>{row.impressions}</td><td>{(row.ctr*100).toFixed(1)}%</td><td>{row.position.toFixed(1)}</td></tr>)}</tbody>
      </table>}
    </section>)}
  </main>;
}
