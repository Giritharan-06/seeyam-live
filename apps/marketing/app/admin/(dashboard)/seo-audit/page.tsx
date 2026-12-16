import { cmsAdmin } from "@/lib/cms/store";
import { getSeoTargets } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { auditSnapshotKey, type AuditSnapshot } from "@/lib/seo-audit";
import { runSeoAudit, reviewSeoIssue } from "@/actions/technical-seo";
import SeoActionForm from "@/components/admin/SeoActionForm";

export const maxDuration=60;
export default async function Page(){
  await cmsAdmin();
  const [targets,row]=await Promise.all([getSeoTargets(),prisma.siteSetting.findUnique({where:{key:auditSnapshotKey}})]);
  const result=row?.value as unknown as AuditSnapshot | undefined;
  const states=await prisma.siteSetting.findMany({where:{key:{in:result?.findings.map(issue=>"seoAuditReview:"+issue.id) || []}}});
  const byId=new Map(states.map(state=>[state.key,state.value]));
  return <main className="mx-auto max-w-6xl space-y-6 p-6">
    <h1 className="text-3xl font-bold">SEO Audit</h1>
    <SeoActionForm action={runSeoAudit} label="Run public HTML audit">
      <label>Page group <select name="offset" className="rounded border p-2">{targets.filter((_,i)=>i%8===0).map((target,i)=><option key={target.path} value={i*8}>From {target.path} · up to 8 pages</option>)}</select></label>
    </SeoActionForm>
    {result && <><p>Last audit {new Date(result.at).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})} · {result.paths.length} pages · {result.linksChecked} internal links</p>
      <p className="break-words text-sm">{result.paths.join(" · ")}</p>
      {!result.findings.length && <p>No issues found in this sample.</p>}
      {result.findings.map(issue=><SeoActionForm key={issue.id} action={reviewSeoIssue} label="Save review status">
        <input type="hidden" name="id" value={issue.id}/><p className="font-semibold">{issue.severity} · {issue.path} · {issue.issue}</p>
        <p>{issue.fix}</p>
        <label>State <select name="state" defaultValue={String(byId.get("seoAuditReview:"+issue.id) || "open")} className="rounded border p-2"><option value="open">Open</option><option value="reviewed">Reviewed</option><option value="fixed">Fixed</option></select></label>
      </SeoActionForm>)}
    </>}
  </main>;
}
