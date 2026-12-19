"use client";

import { useEffect, useState, useTransition } from "react";
import { assignLead, getLeadWorkflow, removeLead } from "@/actions/lead-workflow";
import { scheduleFollowUp } from "@/actions/lead-preferences";

export default function LeadWorkflow({ id, onSaved, onRemoved }: { id: string; onSaved: () => void; onRemoved: (message: string) => void }) {
  const [details, setDetails] = useState<Awaited<ReturnType<typeof getLeadWorkflow>>>();
  const [status, setStatus] = useState("");
  const [pending, startTransition] = useTransition();
  useEffect(() => {
    let current = true;
    getLeadWorkflow(id).then(value => { if (current) setDetails(value); })
      .catch(() => { if (current) setStatus("Lead workflow could not be loaded."); });
    return () => { current = false; };
  }, [id]);
  return <section className="space-y-4 rounded-xl border p-4">
    {details?.context && <dl className="grid grid-cols-2 gap-2 text-sm">
      {Object.entries({City:details.context.city,District:details.context.district,State:details.context.state,"Landing page":details.context.landingPage, Referrer:details.context.referrer, Device:details.context.device,...details.context.utm, "Shared location":details.context.coordinates && [details.context.coordinates.latitude,details.context.coordinates.longitude].join(", ")}).map(([label,value])=>value && <div key={label}><dt className="font-semibold">{label}</dt><dd className="break-words">{value}</dd></div>)}
    </dl>}
    {details?.staff && <form action={form => startTransition(async () => {
      const result = await assignLead(id, String(form.get("owner") || ""));
      setStatus(result.message);
      if(result.ok) onSaved();
    })} className="flex flex-wrap items-end gap-3">
      <label className="grid gap-1">Assigned staff <select name="owner" defaultValue={details.owner} className="rounded border p-2">
        <option value="">Unassigned</option>
        {details.owner && !details.staff.some(user => user.id === details.owner) && <option value={details.owner} disabled>Inactive staff</option>}
        {details.staff.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
      </select></label>
      <button disabled={pending} className="admin-action rounded px-3 py-2">Save assignment</button>
    </form>}
    {details && <form action={form => startTransition(async () => {
      form.set("id", id);
      try { await scheduleFollowUp(form); setStatus("Follow-up saved."); onSaved(); }
      catch { setStatus("Follow-up could not be saved."); }
    })} className="flex flex-wrap items-end gap-3">
      <label className="grid gap-1">Next call date <input type="date" name="date" defaultValue={details.date} className="rounded border p-2" /></label>
      <button disabled={pending} className="admin-action rounded px-3 py-2">Save follow-up</button>
    </form>}
    {details?.canDelete && <button type="button" disabled={pending} className="rounded border border-red-300 px-3 py-2 text-red-800" onClick={()=>{
      if (!window.confirm("Permanently delete this lead and its follow-up?")) return;
      startTransition(async()=>{
        const result=await removeLead(id);
        if(result.ok) onRemoved(result.message); else setStatus(result.message);
      });
    }}>Delete lead</button>}
    <p role="status">{status || (!details ? "Loading lead workflow…" : "")}</p>
  </section>;
}
