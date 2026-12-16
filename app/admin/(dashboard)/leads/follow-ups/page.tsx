import { leadAccess } from "@/lib/lead-access";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { scheduleFollowUp } from "@/actions/lead-preferences";

export default async function FollowUps({searchParams}: {searchParams:Promise<{status?:string}>}) {
  const {status} = await searchParams;
  const {ids} = await leadAccess("view");
  const prefix = "leadFollowUp:";
  const rows = await prisma.siteSetting.findMany({where:{key:ids ? {in:ids.map(id=>prefix+id)} : {startsWith:prefix}}});
  const leads = await prisma.lead.findMany({where:{id:{in:rows.map(r=>r.key.slice(prefix.length))}}, select:{id:true,fullName:true,phone:true,status:true}});
  const today = new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Kolkata"});
  const visible = rows.filter(row=>status==="overdue"?String(row.value)<today:status==="today"?row.value===today:status==="upcoming"?String(row.value)>today:true);
  const activeFilter = ["overdue", "today", "upcoming"].includes(status ?? "") ? status : "all";
  return <main className="mx-auto w-full max-w-5xl space-y-5 p-4 sm:p-8">
    <header className="admin-page-heading">
      <Link href="/admin/leads" className="text-sm font-bold text-orange-900">← Leads</Link>
      <h1 className="mt-2 font-extrabold">Follow-ups</h1>
    </header>
    <nav aria-label="Filter follow-ups" className="flex flex-wrap gap-2">{["All", "Overdue", "Today", "Upcoming"].map(label => (
      <Link key={label} className="admin-outline-action" aria-current={activeFilter === label.toLowerCase() ? "page" : undefined} href={"/admin/leads/follow-ups?status=" + label.toLowerCase()}>{label}</Link>
    ))}</nav>
    {visible.length === 0 && <p className="admin-empty-panel">{activeFilter === "all" ? "Open a lead to schedule its next call." : `No ${activeFilter === "today" ? "follow-ups due today" : activeFilter + " follow-ups"}.`}</p>}
    {visible.sort((a,b)=>String(a.value).localeCompare(String(b.value))).map(row=>{
      const lead=leads.find(l=>prefix+l.id===row.key);
      if (!lead) return null;
      const date=String(row.value);
      return <article key={lead.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-5">
        <div><strong>{lead.fullName}</strong><p><a href={"tel:"+lead.phone}>{lead.phone}</a> · {lead.status}</p></div>
        <span>{date} · {date<today?"Overdue":date===today?"Today":"Upcoming"}</span>
        <form action={scheduleFollowUp}><input type="hidden" name="id" value={lead.id}/><button className="rounded-lg border px-3 py-2">Mark complete</button></form>
      </article>})}</main>;
}
