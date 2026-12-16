import { cmsAdmin } from "@/lib/cms/store";
import { getSeoTargets } from "@/lib/seo";
import { webVitals } from "@/lib/google-seo";

export const maxDuration=60;
const number = (value:number|null, unit="") => value===null ? "Unavailable" : value.toLocaleString("en-IN",{maximumFractionDigits:3})+unit;
export default async function Page({searchParams}:{searchParams:Promise<{path?:string;device?:string}>}){
  await cmsAdmin();
  const [targets,params]=await Promise.all([getSeoTargets(),searchParams]);
  const path=targets.find(target=>target.path===params.path)?.path;
  const device=params.device==="desktop"?"desktop":"mobile";
  const result=path?await webVitals(path,device):null;
  return <main className="mx-auto max-w-5xl space-y-6 p-6"><h1 className="text-3xl font-bold">Core Web Vitals</h1>
    <form className="flex flex-wrap gap-3">
      <label>Public URL <select className="rounded border p-2" name="path" defaultValue={path || "/"}>{targets.map(target=><option key={target.path}>{target.path}</option>)}</select></label>
      <label>Device <select className="rounded border p-2" name="device" defaultValue={device}><option value="mobile">Mobile</option><option value="desktop">Desktop</option></select></label>
      <button className="rounded border px-3">Load measurements</button>
    </form>
    {result && (result.ok ? <div className="grid gap-4 sm:grid-cols-2">
      <section className="space-y-2 rounded border bg-white p-5"><h2 className="font-semibold">PageSpeed Insights lab test</h2><p>Performance score {number(result.data.lab.score)}</p><p>LCP {number(result.data.lab.lcp," ms")} · CLS {number(result.data.lab.cls)}</p></section>
      <section className="space-y-2 rounded border bg-white p-5"><h2 className="font-semibold">CrUX field data · 75th percentile</h2>
        {result.data.field ? <p>LCP {number(result.data.field.lcp," ms")} · INP {number(result.data.field.inp," ms")} · CLS {number(result.data.field.cls)}</p> : <p>{result.data.fieldNote}</p>}
      </section>
    </div> : <p role="status">{result.message}</p>)}
  </main>;
}
