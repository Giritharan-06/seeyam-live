import Link from "next/link";
import { cmsAdmin } from "@/lib/cms/store";
import { readGa4, analyticsInsights } from "@/lib/ga4-report";

const number=(value:number|null)=>value===null?"—":value.toLocaleString("en-IN");
const date=(time:number)=>new Date(time).toISOString().slice(0,10);
export default async function Page({searchParams}:{searchParams:Promise<{days?:string}>}){
  await cmsAdmin();
  const days=Number((await searchParams).days);
  const period=days===7 || days===90 ? days : 28;
  const end=Date.now()-86400000, start=end-(period-1)*86400000;
  const result=await readGa4(date(start),date(end));
  const report=result.ok ? result.data : null;
  const insights=report ? analyticsInsights(report) : [];
  const eventNames=[["contact_click","Call and WhatsApp clicks"],["generate_lead","Confirmed website lead events"],["demo_request_success","Confirmed demo conversions"]];

  return <main className="mx-auto max-w-6xl space-y-6 p-6">
    <header className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-bold">GA4 Analytics</h1><Link className="underline" href="/admin/campaigns">Lead campaign report</Link></header>
    <form className="flex flex-wrap items-center gap-3"><label>Period <select name="days" defaultValue={period} className="rounded border p-2"><option value="7">7 days</option><option value="28">28 days</option><option value="90">90 days</option></select></label><button className="rounded border px-3 py-2">View report</button><span className="basis-full sm:basis-auto">{date(start)} to {date(end)}</span></form>
    {!result.ok && <p className="rounded border bg-white p-5" role="status">{result.message}</p>}
    {report && <>
      {report.limited && <p role="status">Google reported thresholding or grouped rows. Visible counts may be incomplete.</p>}
      <dl className="grid gap-4 sm:grid-cols-3">{Object.entries(report.totals).map(([label,value])=><div key={label} className="min-w-0 rounded-xl border bg-white p-4"><dt className="capitalize">{label}</dt><dd className="break-all text-3xl font-bold">{number(value)}</dd></div>)}</dl>
      <section className="space-y-3 rounded-xl border bg-white p-5"><h2 className="text-xl font-bold">Smart Insights</h2>
        {insights.length ? <ul className="list-disc space-y-2 pl-5">{insights.map(item=><li key={item}>{item}</li>)}</ul> : <p>No actionable pattern met the evidence thresholds for this period.</p>}
      </section>
      <section className="space-y-3 rounded-xl border bg-white p-5"><h2 className="text-xl font-bold">CTA and enquiry events</h2>
        <p className="text-sm">Demo conversions are included in confirmed lead events. Call and WhatsApp clicks measure intent.</p>
        <dl>{eventNames.map(([name,label])=>{
          const rows=report.events.filter(event=>event.name===name);
          return <div key={name} className="flex justify-between gap-4 border-t py-2"><dt>{label}</dt><dd>{rows.length ? number(rows.reduce((total,row)=>total+(row.count || 0),0)) : "No reported events"}</dd></div>;
        })}</dl>
      </section>
      <section className="overflow-auto rounded-xl border bg-white p-5"><h2 className="text-xl font-bold">Daily trend</h2>
        {report.daily.length ? <table className="w-full text-left"><thead><tr><th>Day</th><th>Users</th><th>Sessions</th><th>Sessions trend</th></tr></thead><tbody>{report.daily.map(row=><tr className="border-t" key={row.date}><td className="p-2">{row.date.replace(/^(....)(..)(..)$/, "$1-$2-$3")}</td><td>{number(row.users)}</td><td>{number(row.sessions)}</td><td>{row.sessions!==null && <progress aria-label="Sessions" value={row.sessions} max={Math.max(1,...report.daily.map(day=>day.sessions || 0))}/>}</td></tr>)}</tbody></table> : <p>No daily data for this period.</p>}
      </section>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">{[{title:"Top pages",rows:report.pages.map(row=>({key:row.path,value:row.views})),unit:"Views"},{title:"Traffic sources",rows:report.sources.map(row=>({key:row.source,value:row.sessions})),unit:"Sessions"}].map(section=><section className="min-w-0 overflow-auto rounded-xl border bg-white p-5" key={section.title}><h2 className="text-xl font-bold">{section.title}</h2>
        {section.rows.length ? <table className="w-full text-left"><thead><tr><th>{section.title}</th><th>{section.unit}</th></tr></thead><tbody>{section.rows.map(row=><tr key={row.key} className="border-t"><td className="break-all p-2">{row.key}</td><td>{number(row.value)}</td></tr>)}</tbody></table> : <p>No rows for this period.</p>}
      </section>)}</div>
    </>}
  </main>;
}
