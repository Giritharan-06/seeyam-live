import { useState } from "react";
import Link from "next/link";
import { Activity, ArrowUpRight, CalendarClock, CheckCircle2, ChevronDown, UserPlus } from "lucide-react";

type Count = { label: string | null; count: number };
type ActivityStats = {
  uncontacted: number;
  contacted: number;
  overdue: number;
  totalLeads: number;
  courses: Count[];
  sources: Count[];
  locations: Count[];
  trend: (Count & { day: string })[];
};

const number = new Intl.NumberFormat("en-IN");
const dateLabel = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
const groups = { courses: "Courses", sources: "Sources", locations: "Locations" } as const;
const groupKeys = ["courses", "sources", "locations"] as const;

export default function LeadActivity({ stats, courses }: {
  stats: ActivityStats;
  courses: { id: string; title: string }[];
}) {
  const [group, setGroup] = useState<(typeof groupKeys)[number]>("courses");
  const courseLabel = (id: string | null) => courses.find(course => course.id === id)?.title || id || "Unspecified";
  const breakdown = [...stats[group]].sort((a, b) => b.count - a.count).slice(0, 8);
  const dayTotals = new Map<string, number>();
  for (const row of stats.trend) dayTotals.set(row.day, (dayTotals.get(row.day) ?? 0) + row.count);
  const today = new Date(Date.now() + 19_800_000).toISOString().slice(0, 10);
  const series = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(Date.parse(today) - (6 - index) * 86_400_000);
    const day = date.toISOString().slice(0, 10);
    return { day, date, count: dayTotals.get(day) ?? 0 };
  });
  const total = series.reduce((sum, day) => sum + day.count, 0);
  const peak = Math.max(1, ...series.map(day => day.count));
  const statuses = [
    { label: "Awaiting contact", count: stats.uncontacted, Icon: UserPlus, tone: "orange" },
    { label: "Contacted", count: stats.contacted, Icon: CheckCircle2, tone: "green" },
    { label: "Overdue follow-ups", count: stats.overdue, Icon: CalendarClock, tone: "red" },
  ];

  return (
    <section className="admin-surface admin-lead-activity" aria-labelledby="lead-activity-heading">
      <header className="admin-activity-header">
        <div>
          <span className="admin-icon-tile"><Activity size={22} aria-hidden="true" /></span>
          <h2 id="lead-activity-heading">Lead activity</h2>
        </div>
        <Link className="admin-outline-action" href="/admin/leads">
          View leads <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </header>

      <div className="admin-activity-metrics">
        {statuses.map(({ label, count, Icon, tone }) => {
          const metric = <><Icon size={17} aria-hidden="true" /><span>{label}</span><strong>{number.format(count)}</strong></>;
          return tone === "red"
            ? <Link className="admin-activity-metric" data-tone={tone} key={label} href="/admin/leads/follow-ups?status=overdue">
                {metric}<ArrowUpRight className="admin-metric-arrow" size={15} aria-hidden="true" />
              </Link>
            : <div className="admin-activity-metric" data-tone={tone} key={label}>{metric}</div>;
        })}
      </div>

      <div className="admin-activity-columns">
        <div className="admin-activity-panel">
          <div className="admin-activity-panel-heading">
            <div><h3>Daily enquiries</h3><p>Last 7 days · Chennai time</p></div>
            <strong aria-label={`${number.format(total)} total enquiries`}>{number.format(total)}</strong>
          </div>
          <ol className="admin-activity-plot">
            {series.map(({ day, date, count }) => (
              <li key={day} title={`${dateLabel.format(date)} · ${number.format(count)} enquiries`}>
                <div className="admin-activity-bar-track" aria-hidden="true">
                  <div className="admin-activity-bar" style={{ height: `${count / peak * 100}%` }}>
                    <span>{number.format(count)}</span>
                  </div>
                </div>
                <time dateTime={day}><span aria-hidden="true">{date.getUTCDate()}</span><span className="sr-only">{dateLabel.format(date)} · {number.format(count)} enquiries</span></time>
              </li>
            ))}
          </ol>
          <details className="admin-activity-details">
            <summary>Daily course breakdown <ChevronDown size={16} aria-hidden="true" /></summary>
            {stats.trend.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm" aria-label="Daily course enquiries">
                  <thead><tr><th scope="col">Date</th><th scope="col">Course</th><th scope="col">Enquiries</th></tr></thead>
                  <tbody>{stats.trend.map(({ day, label, count }) => (
                    <tr key={`${day}:${label ?? ""}`}><td>{day}</td><td>{courseLabel(label)}</td><td>{number.format(count)}</td></tr>
                  ))}</tbody>
                </table>
              </div>
            ) : <p>No recent enquiries.</p>}
          </details>
        </div>

        <div className="admin-activity-panel">
          <div className="admin-activity-panel-heading">
            <div><h3>Enquiry breakdown</h3><p>All recorded leads</p></div>
          </div>
          <div className="admin-activity-filters" role="group" aria-label="Group enquiries by">
            {groupKeys.map(key => <button key={key} type="button" aria-pressed={group === key} onClick={() => setGroup(key)}>{groups[key]}</button>)}
          </div>
          <div aria-live="polite">
            <h4 className="sr-only">Enquiries by {groups[group].toLowerCase()}</h4>
            {breakdown.length ? (
              <ul className="admin-activity-breakdown">
                {breakdown.map(({ label, count }) => (
                  <li key={label ?? ""}>
                    <div><span>{group === "courses" ? courseLabel(label) : label || "Unspecified"}</span><strong>{number.format(count)}</strong></div>
                    <progress aria-hidden="true" value={count} max={Math.max(1, stats.totalLeads, count)} />
                  </li>
                ))}
              </ul>
            ) : <p className="admin-empty-panel">{group === "locations" ? "No locations recorded." : "No enquiries recorded."}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
