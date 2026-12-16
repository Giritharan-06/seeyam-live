import Link from "next/link";

type CountRow = { label: string; count: number };

export default function ReportMetrics({ statuses, sources, month, campaigns, query, courses, staff }: {
  staff:{id:string;name:string}[];
  query:URLSearchParams; courses:{id:string;title:string}[];
  month:string; campaigns:{campaign:string;status:string;count:number}[];
  statuses: CountRow[];
  sources: CountRow[];
}) {
  const total = statuses.reduce((sum, row) => sum + row.count, 0);

  const totals=new Map<string,{leads:number;enrolled:number}>();
  for(const row of campaigns){const item=totals.get(row.campaign)||{leads:0,enrolled:0};item.leads+=row.count;if(row.status==="ENROLLED")item.enrolled+=row.count;totals.set(row.campaign,item);}
  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 pb-10 sm:px-8">
      <header className="admin-feature admin-page-heading rounded-3xl border p-6 sm:p-8">
        <h1 className="font-extrabold">Monthly lead report</h1><form className="report-filters mt-4 flex flex-wrap items-center gap-3"><label>Report month <input type="month" name="month" defaultValue={month} required/></label><label>From <input name="from" type="date" defaultValue={query.get("from") || ""}/></label>
          <label>To <input name="to" type="date" defaultValue={query.get("to") || ""}/></label>
          <label>Course <select name="course" defaultValue={query.get("course") || ""}><option value="">All</option>{courses.map(course=><option key={course.id} value={course.id}>{course.title}</option>)}</select></label>
          <label>Status <select name="status" defaultValue={query.get("status") || ""}><option value="">All</option>{["NEW","CONTACTED","COUNSELING","ENROLLED","DROPPED"].map(status=><option key={status}>{status}</option>)}</select></label>
          <label>Assigned staff <select name="assignee" defaultValue={query.get("assignee") || ""}><option value="">All</option>{staff.map(user=><option key={user.id} value={user.id}>{user.name}</option>)}</select></label>
          <label>Source <input className="rounded border px-2" name="source" defaultValue={query.get("source") || ""}/></label>
          <button className="rounded border px-3 py-1">View report</button>
          <a className="underline" href={"/api/admin/monthly-report?"+query}>Download CSV</a>
          <a className="underline" href={"/api/admin/monthly-report?"+query+"&format=xlsx"}>Download XLSX</a></form>
        <p className="mt-2 text-slate-700">{total.toLocaleString("en-IN")} total enquiries</p>
        <Link href="/admin/leads" className="admin-action mt-4 inline-flex rounded-xl px-4 py-2.5 text-sm font-bold">
          Open Leads
        </Link>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        {[{ title: "Lead status", rows: statuses }, { title: "Lead source", rows: sources }].map(({ title, rows }) => (
          <section key={title} className="rounded-2xl border bg-white p-5">
            <h2 className="font-bold text-slate-900">{title}</h2>
            {rows.length === 0 ? <p className="mt-3 text-sm text-slate-600">No leads recorded yet.</p> : (
              <dl className="mt-3 divide-y divide-orange-100">
                {rows.map(({ label, count }, index) => (
                  <div className="flex justify-between gap-4 py-2 text-sm" key={`${label}-${index}`}>
                    <dt className="break-all capitalize">{label.toLowerCase().replaceAll("_", " ")}</dt>
                    <dd className="font-semibold tabular-nums">{count.toLocaleString("en-IN")}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
        ))}
      </div>
      <section className="rounded-xl border bg-white p-5"><h2 className="font-bold">Campaign performance</h2>{totals.size ? <div className="mt-3 overflow-x-auto"><table className="admin-data-table w-full text-left"><thead><tr><th scope="col">Campaign</th><th scope="col">Enquiries</th><th scope="col">Enrolled</th></tr></thead><tbody>{Array.from(totals,([name,counts])=><tr key={name}><td className="break-words">{name}</td><td>{counts.leads}</td><td>{counts.enrolled}</td></tr>)}</tbody></table></div>:<p className="mt-2 text-sm text-slate-600">No campaign-tagged enquiries this month.</p>}</section>
    </main>
  );
}
