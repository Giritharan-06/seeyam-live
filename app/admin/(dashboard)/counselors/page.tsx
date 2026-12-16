import { saveLeadGrant } from "@/actions/lead-grants";
import { grantSchema, permissions, leadAccess } from "@/lib/lead-access";
import { redirect } from "next/navigation";
import { getSession, hasSecureAdminConfiguration } from "@/lib/auth";
import { prisma } from "@/lib/db";
import AdminHeader from "@/components/admin/AdminHeader";
import CounselorForm from "@/components/admin/CounselorForm";

export default async function Counselors() {
  if ((await getSession())?.role !== "ADMIN") redirect("/admin");
  try { await leadAccess("manage"); } catch { redirect("/admin"); }
  const accounts = await prisma?.user.findMany({ where: { role: "COUNSELOR" },
    select: { id: true, name: true, email: true, active: true }, orderBy: { name: "asc" },
  }).catch(() => null);
  const grants = await prisma.siteSetting.findMany({where:{key:{startsWith:"leadGrant:"}}});
  const clientGrant = grantSchema.parse(grants.find(row=>row.key==="leadGrant:usr-admin-1")?.value ?? {scope:"all",permissions:permissions.options});
  const enabled = Boolean(accounts && hasSecureAdminConfiguration);
  return <><AdminHeader /><main className="mx-auto max-w-5xl space-y-5 p-4 md:p-8">
    <header className="admin-page-heading"><h1 className="text-3xl font-bold">Users &amp; Roles</h1></header>
    {process.env.SEEYAM_PORTAL === "marketing" && <form action={saveLeadGrant} className="space-y-3 rounded-xl border bg-white p-5">
      <input type="hidden" name="id" value="usr-admin-1"/><h2 className="font-bold">Client Admin permissions</h2>
      <label>Lead visibility <select name="scope" defaultValue={clientGrant.scope}><option value="assigned">Assigned only</option><option value="all">All leads</option><option value="read-only">View only</option></select></label>
      <fieldset className="flex flex-wrap gap-3"><legend>Permissions</legend>{permissions.options.map(p=><label key={p}><input type="checkbox" name="permission" value={p} defaultChecked={clientGrant.permissions.includes(p)}/> {p}</label>)}</fieldset>
      <button type="submit" className="rounded border px-4 py-2">Save Client Admin permissions</button></form>}
    <div className="grid gap-3 sm:grid-cols-2"><section className="rounded-xl border bg-white p-4"><h2 className="font-bold">Administrator</h2><p className="mt-1 text-sm text-slate-600">Manages lead operations and staff access.</p></section><section className="rounded-xl border bg-white p-4"><h2 className="font-bold">Counselor</h2><p className="mt-1 text-sm text-slate-600">Works with enquiries according to the permissions configured below.</p></section></div>
    {!accounts ? <p role="alert">Counselor accounts could not be loaded. Check the database connection.</p> :
      !enabled && <p role="alert">Set ADMIN_PASSWORD and SESSION_SECRET to manage staff accounts.</p>}
    <section className="space-y-4 rounded-xl bg-white p-5"><h2 className="font-bold">Add counselor</h2>
      <CounselorForm enabled={enabled} /></section>
    <section className="space-y-3"><h2 className="font-bold">Managed accounts</h2>
      {accounts?.length === 0 && <p>No managed counselors yet.</p>}
      {accounts?.map(account => <details key={account.id} className="rounded-xl bg-white p-5">
        <summary className="cursor-pointer font-semibold">{account.name} · {account.active ? "Active" : "Inactive"} <span className="break-all text-sm font-normal">{account.email}</span></summary>
        {(() => {
          const grant = grantSchema.parse(grants.find(row=>row.key==="leadGrant:"+account.id)?.value ?? {scope:"assigned",permissions:["view"]});
          return <form action={saveLeadGrant} className="my-5 space-y-3"><input type="hidden" name="id" value={account.id}/>
            <label>Lead visibility <select name="scope" defaultValue={grant.scope}><option value="assigned">Assigned only</option><option value="all">All leads</option><option value="read-only">View only</option></select></label>
            <fieldset className="flex flex-wrap gap-3"><legend>Lead permissions</legend>{permissions.options.map(p=><label key={p}><input type="checkbox" name="permission" value={p} defaultChecked={grant.permissions.includes(p)}/> {p}</label>)}</fieldset>
            <button type="submit" className="rounded border px-4 py-2">Save permissions</button></form>;
        })()}
        <div className="mt-4"><CounselorForm key={JSON.stringify(account)} account={account} enabled={enabled} /></div>
      </details>)}
    </section>
  </main></>;
}
