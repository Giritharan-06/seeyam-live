"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Bell, BookOpen, ChevronDown, ChevronLeft, ChevronRight, ClipboardList, Eye, FileSearch, Files, Gauge, Globe2, Image, LayoutDashboard, Mail, MapPin, Megaphone, Menu, MousePointer2, Plug, Search, Send, Settings, ShieldCheck, Users, Wrench, type LucideIcon } from "lucide-react";
import BrandMark from "@/components/BrandMark";
import styles from "./dashboard.module.css";

type MenuLink = readonly [label: string, href: string];

const sections = [
  {
    title: "Leads & campaigns", Icon: Megaphone,
    links: [["Leads", "/admin/leads"], ["Reports", "/admin/operations/reports"], ["Campaign Tracking", "/admin/campaigns"]],
    extraLabel: "Lead tools",
    extra: [["Follow-ups", "/admin/leads/follow-ups"], ["Email Automation", "/admin/email-automation"], ["Marketing Tracking", "/admin/marketing-settings"]],
  },
  {
    title: "Website", Icon: Globe2,
    links: [["Website Content", "/admin/website-content"], ["Publishing", "/admin/publishing"]],
    extraLabel: "Catalogue & media",
    extra: [["Courses", "/admin/courses"], ["Branches", "/admin/branches"], ["Media Library", "/admin/media"]],
  },
  {
    title: "SEO & analytics", Icon: BarChart3,
    links: [["SEO Manager", "/admin/seo"], ["Analytics", "/admin/analytics"]],
    extraLabel: "Search tools",
    extra: [["Search Console", "/admin/search-console"], ["Keyword Manager", "/admin/keywords"], ["Technical SEO", "/admin/technical-seo"], ["SEO Audit", "/admin/seo-audit"], ["Core Web Vitals", "/admin/web-vitals"]],
  },
  {
    title: "Administration", Icon: Settings,
    links: [["System Settings", "/admin/settings"]],
    extraLabel: "Access & integrations",
    extra: [["Roles & Users", "/admin/counselors"], ["Integrations", "/admin/integrations"], ["Audit Logs", "/admin/audit-log"]],
  },
] as const;

const menuIcons: Record<string, LucideIcon> = {
  Leads: Users, Reports: BarChart3, "Campaign Tracking": Megaphone,
  "Follow-ups": Bell, "Email Automation": Mail, "Marketing Tracking": MousePointer2,
  "Website Content": Files, Publishing: Send, Courses: BookOpen, Branches: MapPin, "Media Library": Image,
  "SEO Manager": Search, Analytics: BarChart3, "Search Console": Eye, "Keyword Manager": FileSearch,
  "Technical SEO": Wrench, "SEO Audit": ShieldCheck, "Core Web Vitals": Gauge,
  "System Settings": Settings, "Roles & Users": ShieldCheck, Integrations: Plug, "Audit Logs": ClipboardList,
};

export function MarketingLocation() {
  const pathname = usePathname();
  const section = sections.find(group => [...group.links, ...group.extra].some(([, href]) =>
    pathname === href || pathname.startsWith(href + "/"),
  ));
  if (!section) return null;
  const current = [...section.links, ...section.extra].find(([, href]) => pathname === href)
    ?? [...section.links, ...section.extra].find(([, href]) => pathname.startsWith(href + "/"));

  return (
    <nav className={styles.location} aria-label="Breadcrumb">
      <Link href="/admin">Dashboard</Link>
      <ChevronRight size={14} aria-hidden="true" />
      <span>{section.title}</span>
      <ChevronRight size={14} aria-hidden="true" />
      <strong aria-current="page">{current?.[0]}</strong>
    </nav>
  );
}

export default function MarketingNavigation() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  return <MarketingMenu key={pathname} pathname={pathname} collapsed={collapsed} toggleCollapse={() => setCollapsed(current => !current)} />;
}

function MarketingMenu({ pathname, collapsed, toggleCollapse }: { pathname: string; collapsed: boolean; toggleCollapse: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const isCurrent = (href: string) => pathname === href ||
    (href === "/admin/website-content" && pathname.startsWith(href + "/"));

  const navLink = ([label, href]: MenuLink) => (
    <Link key={href} href={href} aria-current={isCurrent(href) ? "page" : undefined}>
      {label}
    </Link>
  );

  return (
    <aside className={styles.sidebar} data-collapsed={collapsed}>
      <div className={styles.menuHeader}>
        <span>Marketing menu</span>
        <button type="button" className={styles.menuToggle} aria-expanded={expanded} aria-controls="marketing-menu" onClick={() => setExpanded(!expanded)}>
          <Menu size={17} aria-hidden="true" /> Menu <ChevronDown size={15} aria-hidden="true" />
        </button>
      </div>
      <div className={styles.desktopMenuHeader}>
        {collapsed && <Link href="/admin" aria-label="SEEYAM Marketing"><BrandMark className="size-9" /></Link>}
        <button type="button" className={styles.collapseToggle} aria-expanded={!collapsed} onClick={toggleCollapse}
          aria-label={collapsed ? "Expand marketing sidebar" : "Collapse marketing sidebar"}
          title={collapsed ? "Expand marketing sidebar" : "Collapse marketing sidebar"}>
          {collapsed ? <ChevronRight size={18} aria-hidden="true" /> : <ChevronLeft size={18} aria-hidden="true" />}
        </button>
      </div>
      {collapsed && <nav className={styles.compactNavigation} aria-label="Marketing">
        <Link href="/admin" aria-label="Dashboard" title="Dashboard" aria-current={isCurrent("/admin") ? "page" : undefined}>
          <LayoutDashboard size={18} aria-hidden="true" />
        </Link>
        {sections.map(section => <div key={section.title} role="group" aria-label={section.title}>
          {[...section.links, ...section.extra].map(([label, href]) => {
            const Icon = menuIcons[label];
            return <Link key={href} href={href} aria-label={label} title={label} aria-current={isCurrent(href) ? "page" : undefined}>
              <Icon size={18} aria-hidden="true" />
            </Link>;
          })}
        </div>)}
      </nav>}
      <nav id="marketing-menu" aria-label="Marketing" data-expanded={expanded} className={styles.navigation}>
        <Link href="/admin" aria-current={isCurrent("/admin") ? "page" : undefined}>
          <LayoutDashboard size={17} aria-hidden="true" /> Dashboard
        </Link>
        {sections.map(({ title, links, extraLabel, extra, Icon }) => (
          <div key={title} className={styles.menuSection} role="group" aria-label={title}>
            <p><Icon size={15} aria-hidden="true" /> {title}</p>
            {links.map(navLink)}
            <details className={styles.moreTools} open={extra.some(([, href]) => isCurrent(href)) || undefined}
              onKeyDown={(event) => {
                if (event.key !== "Escape" || !event.currentTarget.open) return;
                event.currentTarget.open = false;
                event.currentTarget.querySelector("summary")?.focus();
              }}>
              <summary>{extraLabel} <ChevronDown size={15} aria-hidden="true" /></summary>
              <div className={styles.moreMenu}>{extra.map(navLink)}</div>
            </details>
          </div>
        ))}
      </nav>
    </aside>
  );
}
