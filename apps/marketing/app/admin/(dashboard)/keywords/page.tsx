import { cmsAdmin } from "@/lib/cms/store";
import { getSeoTargets } from "@/lib/seo";
import { readSeo } from "@/lib/seo-store";
import { readKeyword } from "@/lib/technical-seo";
import { saveKeyword } from "@/actions/technical-seo";
import SeoActionForm from "@/components/admin/SeoActionForm";

export default async function Page({searchParams}:{searchParams:Promise<{path?:string}>}){
  await cmsAdmin();
  const [targets,seo,params]=await Promise.all([getSeoTargets(),readSeo(),searchParams]);
  const path=targets.find(target=>target.path===params.path)?.path || "/";
  const mapping=await readKeyword(path);
  const legacy=seo?.pages.find(page=>page.path===path)?.fields.focusKeywords.split(/[,;]+/) || [];
  return <main className="mx-auto max-w-5xl space-y-5 p-6">
    <h1 className="text-3xl font-bold">Keyword Manager</h1>
    <p>Editorial keyword mapping · Tamil Nadu, India</p>
    <form className="flex flex-wrap gap-3"><label>Public page <select name="path" defaultValue={path} className="rounded border p-2">{targets.map(target=><option key={target.path} value={target.path}>{target.path}</option>)}</select></label><button className="rounded border px-3">Open mapping</button></form>
    <SeoActionForm key={path} action={saveKeyword} label="Save keyword mapping">
      <input name="path" type="hidden" value={path}/>
      <label className="block">Primary keyword <input name="primary" maxLength={100} defaultValue={mapping?.primary ?? legacy[0] ?? ""} className="block w-full rounded border p-2"/></label>
      <label className="block">Secondary keywords <textarea name="secondary" maxLength={500} defaultValue={mapping?.secondary ?? legacy.slice(1).join(",")} className="block w-full rounded border p-2"/></label>
      <label className="block">Search intent <select name="intent" defaultValue={mapping?.intent || "informational"} className="rounded border p-2">{["informational","commercial","transactional","navigational"].map(intent=><option key={intent}>{intent}</option>)}</select></label>
      <label className="block">Editorial notes <textarea name="notes" maxLength={2500} defaultValue={mapping?.notes} className="block w-full rounded border p-2"/></label>
    </SeoActionForm>
  </main>;
}
