"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users2,
  BookOpen,
  Building2,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  ExternalLink,
  ShieldCheck,
  Search,
  Globe2,
  Bell,
  ChartNoAxesCombined,
} from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { SessionUser } from "@/lib/auth";
import { publicWebsiteHref } from "@/lib/site-url";
import BrandMark from "@/components/BrandMark";

interface AdminSidebarProps {
  user?: SessionUser | null;
}

const NAV_GROUPS = [
  { label: "Leads", items: [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Leads", href: "/admin/leads", icon: Users2 },
    { name: "Reports", href: "/admin/operations/reports", icon: ChartNoAxesCombined, adminOnly: true },
    { name: "Notifications", href: "/admin/operations/notifications", icon: Bell },
  ] },
  { label: "Website", items: [
    { name: "Website Content", href: "/admin/website-content", icon: Globe2, adminOnly: true },
    { name: "SEO Management", href: "/admin/seo", icon: Search, adminOnly: true },
    { name: "Course Management", href: "/admin/courses", icon: BookOpen },
    { name: "Campus Branches", href: "/admin/branches", icon: Building2 },
  ] },
  { label: "Access & Settings", items: [
    { name: "User Controls", href: "/admin/counselors", icon: ShieldCheck, adminOnly: true },
    { name: "Settings", href: "/admin/settings", icon: Settings },
  ] },
];

export default function AdminSidebar({ user }: AdminSidebarProps) {
  const groups = process.env.SEEYAM_PORTAL === "admin" ? [
    { label: "Client operations", items: [NAV_GROUPS[0].items[0], NAV_GROUPS[0].items[1], { name: "Follow-ups & Reminders", href: "/admin/leads/follow-ups", icon: Bell, adminOnly: false }, ...NAV_GROUPS[0].items.slice(2)] },
    { label: "Access", items: [{ ...NAV_GROUPS[2].items[0], name: "Roles & Users" }, { ...NAV_GROUPS[2].items[1], name: "Client Settings" }] },
  ] : NAV_GROUPS;
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      await logoutAction();
    });
  };

  const displayName = user?.name || "Administrator";
  const displayRole = user?.role || "ADMIN";
  const displayEmail = user?.email || "admin@seeyam.com";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <aside
      className={`bg-indigo-950 text-slate-300 border-r border-[#0f2956] flex flex-col justify-between transition-all duration-300 z-30 shrink-0 ${
        collapsed ? "w-14 md:w-20" : "w-14 md:w-64"
      }`}
    >
      {/* Top Brand Logo */}
      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar">
        <div className={`flex items-center border-b border-[#0f2956] p-2 ${collapsed ? "flex-col gap-2" : "justify-center md:justify-between md:gap-2 md:p-4"}`}>
          <Link href="/admin" aria-label="SEEYAM Admin Portal" className="group flex min-w-0 items-center gap-3">
            <BrandMark className={`size-9 shrink-0 ${collapsed ? "md:size-10" : "md:size-12"}`} />
            {!collapsed && (
              <div className="hidden truncate md:block">
                <div className="font-extrabold text-sm text-white tracking-tight leading-none">
                  SEEYAM
                </div>
                <div className="text-[10px] text-blue-400 font-semibold uppercase mt-0.5 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                  <span>Admin Portal</span>
                </div>
              </div>
            )}
          </Link>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-[#0e2a5c] hover:text-white md:block"
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Grouped Navigation Links */}
        <nav aria-label="Admin" className="p-1.5 space-y-5 md:p-3 md:space-y-6">
          {groups.map((group) => (
            <div key={group.label} className="space-y-1.5">
              {!collapsed && (
                <div className="hidden px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 md:block">
                  {group.label}
                </div>
              )}
              {group.items.filter(item => !item.adminOnly || user?.role === "ADMIN").map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href + "/"));

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${collapsed ? "justify-center" : "justify-center md:justify-start"} ${
                      isActive
                        ? "bg-violet-600 text-white shadow-md shadow-blue-600/25"
                        : "text-slate-400 hover:text-white hover:bg-[#0e2a5c]"
                    }`}
                    aria-label={item.name}
                    aria-current={pathname === item.href ? "page" : undefined}
                    title={item.name}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? "text-white" : "text-slate-400 group-hover:text-blue-400"
                      }`}
                    />
                    {!collapsed && (
                      <div className="hidden flex-1 items-center justify-between truncate md:flex">
                        <span>{item.name}</span>
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom User Profile Card & Quick Public Link */}
      <div className="p-1.5 md:p-3 border-t border-[#0f2956] space-y-2 bg-[#051329]">
        {/* Quick View Public Site */}
        <Link
          href={publicWebsiteHref}
          target="_blank"
          className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-[#0e2a5c] hover:text-white ${collapsed ? "justify-center" : "justify-center md:justify-start"}`}
          title="Open Public Website"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          {!collapsed && <span className="hidden md:inline">View Public Website</span>}
        </Link>

        {/* User Card */}
        <div className={`flex items-center rounded-xl border border-[#0f2956] bg-[#071938] p-2 ${collapsed ? "justify-center" : "justify-center md:justify-between"}`}>
          {!collapsed && <div className="hidden min-w-0 items-center gap-2.5 overflow-hidden md:flex">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
              {initial}
            </div>
            <div className="truncate">
              <div className="truncate text-xs font-bold text-white">{displayName}</div>
              <div className="truncate text-[10px] text-slate-400">{displayEmail}</div>
            </div>
          </div>}

          <button
            onClick={handleLogout}
            disabled={isPending}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-[#0e2a5c] transition-colors shrink-0"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
