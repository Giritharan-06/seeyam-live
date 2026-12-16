import Link from "next/link";
import {
  ArrowDownToLine, ArrowRight, ArrowUpRight, BarChart3, CalendarDays, CheckCircle2,
  FileCheck2, FilePenLine, ImageIcon, Megaphone, Search, UserRoundPlus, UsersRound,
} from "lucide-react";
import { readMarketingDashboard } from "@/lib/marketing-dashboard";
import styles from "./dashboard.module.css";

const number = new Intl.NumberFormat("en-IN");
const dayLabel = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
const workspaceLinks = [
  { title: "Campaign Tracking", detail: "Enquiries by campaign and landing page", href: "/admin/campaigns", Icon: Megaphone },
  { title: "Website Content", detail: "Manage drafts and published content", href: "/admin/website-content", Icon: FilePenLine },
  { title: "SEO Manager", detail: "Search titles, descriptions and indexing", href: "/admin/seo", Icon: Search },
  { title: "Media Library", detail: "Browse uploaded files", href: "/admin/media", Icon: ImageIcon },
];
const actions: Record<string, string> = {
  save: "Draft saved", approve: "Approved", publish: "Published", unpublish: "Unpublished", rollback: "Restored",
};

export default async function MarketingDashboard({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const days = (await searchParams).days === "7" ? 7 : 28;
  const data = await readMarketingDashboard(days);
  const report = (status?: string) => {
    const filters = new URLSearchParams(data.dates);
    if (status) filters.set("status", status);
    return `/admin/operations/reports?${filters}`;
  };
  const metrics = [
    { label: "Total leads", value: data.total, detail: "Lead report", href: report(), Icon: UsersRound, tone: "orange" },
    { label: "Awaiting contact", value: data.newLeads, detail: "New leads report", href: report("NEW"), Icon: UserRoundPlus, tone: "amber" },
    { label: "Enrolled leads", value: data.enrolled, detail: "Enrolment report", href: report("ENROLLED"), Icon: CheckCircle2, tone: "green" },
    { label: "Published content", value: data.published, detail: "All time · Publishing inventory", href: "/admin/publishing?status=published", Icon: FileCheck2, tone: "violet" },
  ];
  const firstDay = data.daily[0].date;
  const lastDay = data.daily[data.daily.length - 1].date;
  const peak = Math.max(1, ...data.daily.map(({ count }) => count));
  const dateRange = `${dayLabel.format(new Date(firstDay))} – ${dayLabel.format(new Date(lastDay))}`;

  return (
    <main className={styles.dashboard}>
      <header className={styles.hero}>
        <div>
          <p className={styles.eyebrow}><BarChart3 size={15} aria-hidden="true" /> SEEYAM Marketing</p>
          <h1>Marketing Dashboard</h1>
          <p>Track enquiries, lead sources and the content going live on your website.</p>
        </div>
        <Link className={styles.heroAction} href="/admin/leads">
          Open Leads <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </header>

      <section className={styles.overview} aria-labelledby="overview-heading">
        <div className={styles.overviewHeading}>
          <div>
            <h2 id="overview-heading">Performance overview</h2>
            <p><CalendarDays size={14} aria-hidden="true" /> {dateRange} <span aria-hidden="true">·</span> India time</p>
          </div>
          <div className={styles.period} role="group" aria-label="Reporting period">
            {[7, 28].map((option) => (
              <Link key={option} href={`/admin?days=${option}`} scroll={false} aria-current={days === option ? "true" : undefined}>
                {option} days
              </Link>
            ))}
          </div>
        </div>
        <div className={styles.metrics}>
          {metrics.map(({ label, value, detail, href, Icon, tone }) => (
            <Link key={label} href={href} className={styles.metric} data-tone={tone}>
              <span className={styles.metricTop}>
                <span className={styles.metricIcon}><Icon size={20} aria-hidden="true" /></span>
                <ArrowUpRight className={styles.metricArrow} size={17} aria-hidden="true" />
              </span>
              <span className={styles.metricLabel}>{label}</span>
              <strong>{number.format(value)}</strong>
              <span className={styles.metricDetail}>{detail}</span>
            </Link>
          ))}
        </div>
      </section>

      <div className={styles.panels}>
        <section className={styles.panel} aria-labelledby="trend-heading">
          <header className={styles.panelHeading}>
            <div><h2 id="trend-heading">Lead activity</h2><p>Enquiries received each day</p></div>
            <Link className={styles.textLink} href={report()}>View report <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </header>
          {data.total > 0 ? (
            <figure className={styles.chart} aria-label={`Daily enquiries, ${dateRange}`}>
              <div className={styles.chartPlot} style={{ gridTemplateColumns: `repeat(${days}, minmax(0, 1fr))` }} aria-hidden="true">
                {data.daily.map(({ date, count }) => (
                  <span key={date} className={styles.chartDay} title={`${dayLabel.format(new Date(date))} · ${number.format(count)} enquiries`}>
                    <span className={styles.chartBar} data-empty={count === 0} style={{ height: `${count / peak * 100}%` }} />
                  </span>
                ))}
              </div>
              <div className={styles.chartDates} aria-hidden="true">
                <span>{dayLabel.format(new Date(firstDay))}</span>
                <span>{dayLabel.format(new Date(data.daily[Math.floor(days / 2)].date))}</span>
                <span>{dayLabel.format(new Date(lastDay))}</span>
              </div>
              <ul className="sr-only">
                {data.daily.map(({ date, count }) => <li key={date}>{dayLabel.format(new Date(date))}, {number.format(count)} enquiries</li>)}
              </ul>
            </figure>
          ) : <p className={styles.empty}>No enquiries during this period.</p>}
        </section>

        <section className={styles.panel} aria-labelledby="sources-heading">
          <header className={styles.panelHeading}>
            <div><h2 id="sources-heading">Lead sources</h2><p>Where enquiries came from</p></div>
            <Link className={styles.textLink} href={`/admin/campaigns?days=${days}`}>Campaigns <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </header>
          {data.sources.length ? (
            <ul className={styles.sources}>
              {data.sources.map(({ label, count }, index) => (
                <li key={`${index}-${label}`}>
                  <div><span>{label}</span><strong>{number.format(count)}</strong></div>
                  <span className={styles.sourceTrack} aria-hidden="true"><span style={{ width: `${100 * count / data.total}%` }} /></span>
                </li>
              ))}
            </ul>
          ) : <p className={styles.empty}>Source data appears when enquiries are received.</p>}
        </section>

        <section className={styles.panel} aria-labelledby="publishing-heading">
          <header className={styles.panelHeading}>
            <div><h2 id="publishing-heading">Publishing activity</h2><p>Latest website content revisions</p></div>
            <Link className={styles.textLink} href="/admin/audit-log">View history <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </header>
          {data.history.length ? (
            <ul className={styles.activity}>
              {data.history.map((entry) => (
                <li key={entry.eventId.toString()}>
                  <span className={styles.activityIcon}><FilePenLine size={16} aria-hidden="true" /></span>
                  <div><strong>{entry.id}</strong><span>{entry.kind} · {actions[entry.action] ?? entry.action}</span></div>
                  <time dateTime={entry.createdAt.toISOString()}>{dayLabel.format(entry.createdAt)}</time>
                </li>
              ))}
            </ul>
          ) : <p className={styles.empty}>No content revisions yet.</p>}
        </section>

        <section className={styles.panel} aria-labelledby="workspace-heading">
          <header className={styles.panelHeading}>
            <div><h2 id="workspace-heading">Marketing tools</h2><p>Manage campaigns and your website</p></div>
          </header>
          <ul className={styles.workspaceLinks}>
            {workspaceLinks.map(({ title, detail, href, Icon }) => (
              <li key={href}>
                <Link href={href}>
                  <span className={styles.activityIcon}><Icon size={16} aria-hidden="true" /></span>
                  <div><strong>{title}</strong><span>{detail}</span></div>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <a className={`${styles.textLink} ${styles.download}`} href={`/api/admin/monthly-report?${data.dates}&format=xlsx`} download>
        <ArrowDownToLine size={16} aria-hidden="true" /> Download period report
      </a>
    </main>
  );
}
