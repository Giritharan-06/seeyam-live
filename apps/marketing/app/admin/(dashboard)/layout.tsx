import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { logoutAction } from "@/actions/auth";
import { prisma } from "@/lib/db";
import { CatalogOptions } from "@/components/admin/CatalogOptions";
import SkipToContent, { mainContentId } from "@/components/SkipToContent";
import MarketingNavigation, { MarketingLocation } from "./marketing-navigation";
import styles from "./dashboard.module.css";
import { LogOut, Settings } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function MarketingLayout({children}: {children: React.ReactNode}) {
  const user = await getSession();
  if (user?.role !== "ADMIN") redirect("/admin/login");
  const [courses, branches] = await Promise.all([
    prisma.course.findMany({select:{id:true,title:true},orderBy:{title:"asc"}}),
    prisma.branch.findMany({select:{id:true,name:true,city:true},orderBy:{name:"asc"}}),
  ]);
  return <div className="marketing-workspace min-h-screen bg-slate-100 text-slate-900">
    <SkipToContent />
    <header className={styles.topbar}>
      <div className={styles.topbarInner}>
        <Link href="/admin" className={styles.brand}><BrandMark className="size-10 sm:size-11" /> SEEYAM <span>Marketing</span></Link>
        <div className={styles.headerActions}>
          <Link href="/admin/settings" className={styles.headerOption} aria-label="Settings"><Settings size={17} aria-hidden="true" /><span>Settings</span></Link>
          <form className={styles.signOut} action={logoutAction}><button type="submit"><LogOut size={16} aria-hidden="true" /> Sign out</button></form>
        </div>
      </div>
    </header>
    <div className={styles.workspace}>
      <MarketingNavigation />
      <div id={mainContentId} tabIndex={-1} className={styles.workspaceContent}>
        <MarketingLocation />
        <CatalogOptions value={{courses,branches}}>{children}</CatalogOptions>
      </div>
    </div>
  </div>;
}
