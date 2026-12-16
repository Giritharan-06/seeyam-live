import Link from "next/link";
import { cmsAdmin } from "@/lib/cms/store";
import { getSeoTargets } from "@/lib/seo";
import { readRedirects } from "@/lib/technical-seo";
import { prisma } from "@/lib/db";
import { saveRedirect } from "@/actions/technical-seo";
import SeoActionForm from "@/components/admin/SeoActionForm";

export default async function Page(){
  await cmsAdmin();
  const [rules,targets,missing,changes]=await Promise.all([readRedirects(),getSeoTargets(),prisma.siteSetting.findMany({
    where:{key:{startsWith:"seoMissing:"}},orderBy:{key:"desc"},take:100,
  }),prisma.siteSetting.findMany({where:{key:{startsWith:"seoHistory:"}},orderBy:{key:"desc"},take:30})]);
  return <main className="mx-auto max-w-6xl space-y-6 p-6">
    <h1 className="text-3xl font-bold">Technical SEO</h1>
    <nav className="flex flex-wrap gap-4 underline"><Link href="/admin/seo">Metadata and robots settings</Link><Link href="/admin/seo-audit">SEO audit</Link><Link href="/admin/search-console">Search Console</Link><Link href="/admin/web-vitals">Core Web Vitals</Link></nav>
    <h2 className="text-xl font-semibold">Redirects</h2>
    <SeoActionForm action={saveRedirect} label="Save redirect">
      <label className="block">Source path <input className="rounded border p-2" name="from" placeholder="/old-path" required/></label>
      <label className="block">Destination <select className="rounded border p-2" name="to">{targets.map(target=><option key={target.path}>{target.path}</option>)}</select></label>
      <label className="block">Response <select className="rounded border p-2" name="status"><option value="301">301 permanent</option><option value="302">302 temporary</option></select></label>
    </SeoActionForm>
    {rules.map(rule=><SeoActionForm key={rule.from} action={saveRedirect} label="Remove rule">
      <input type="hidden" name="from" value={rule.from}/><input type="hidden" name="operation" value="delete"/>
      <p>{rule.from} → {rule.to} · {rule.status}</p>
    </SeoActionForm>)}
    <section className="overflow-x-auto"><h2 className="text-xl font-semibold">Missing page requests</h2>
      {missing.length ? <table className="mt-2 w-full text-left"><thead><tr><th>Date (UTC)</th><th>Path</th><th>Requests</th></tr></thead><tbody>
        {missing.map(row=><tr className="border-b" key={row.key}><td>{row.key.slice(11,21)}</td><td>{row.key.slice(22)}</td><td>{String(row.value)}</td></tr>)}
      </tbody></table> : <p>No monitored page misses recorded.</p>}
    </section>
    <section><h2 className="text-xl font-semibold">Recent SEO changes</h2>{changes.length ? <ul>{changes.map(entry=>{const event=entry.value as {path:string;actor:string;at:string};return <li className="border-b py-2" key={entry.key}>{event.path} · {event.actor} · {event.at}</li>})}</ul> : <p>No metadata or crawl-rule edits recorded.</p>}</section>
  </main>;
}
