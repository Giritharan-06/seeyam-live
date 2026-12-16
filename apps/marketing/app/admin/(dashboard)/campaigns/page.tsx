import { cmsAdmin } from "@/lib/cms/store";
import { campaignReport } from "@/lib/campaign-report";

export default async function Page({searchParams}:{searchParams:Promise<{days?:string;campaign?:string}>}){
  await cmsAdmin();
  const params=await searchParams;
  const selected=Number(params.days);
  const days=selected===7 || selected===90 ? selected : 28;
  const rows=await campaignReport(days);
  const campaign=params.campaign?.slice(0,150) || "";
  const visible=campaign?rows.filter(row=>row.campaign===campaign):rows;
  return <main className="mx-auto max-w-6xl space-y-6 p-6"><h1 className="text-3xl font-bold">Campaign Tracking</h1>
    <p>Confirmed enquiries in the last {days} days, grouped by recorded campaign, source and landing page.</p>
    <form className="flex flex-wrap gap-3"><label>Period <select className="rounded border p-2" name="days" defaultValue={days}><option value="7">7 days</option><option value="28">28 days</option><option value="90">90 days</option></select></label>
      <label>Campaign <select className="rounded border p-2" name="campaign" defaultValue={campaign}><option value="">All campaigns</option>{[...new Set(rows.map(row=>row.campaign))].map(key=><option key={key}>{key}</option>)}</select></label><button className="rounded border px-3">Apply filters</button></form>
    {visible.length ? <div className="overflow-auto rounded-xl border bg-white p-4"><table className="w-full text-left"><thead><tr>{["Campaign","Source","Medium","Landing page","Referrer origin","Leads","Demos","Enrolled"].map(col=><th className="p-2" scope="col" key={col}>{col}</th>)}</tr></thead>
      <tbody>{visible.map((row,index)=><tr key={index} className="border-t"><td className="p-2">{row.campaign}</td><td>{row.source}</td><td>{row.medium}</td><td>{row.landing}</td><td>{row.referrer}</td><td>{row.leads}</td><td>{row.demos}</td><td>{row.enrolled}</td></tr>)}</tbody>
    </table></div> : <p>No matching enquiries.</p>}
  </main>;
}
