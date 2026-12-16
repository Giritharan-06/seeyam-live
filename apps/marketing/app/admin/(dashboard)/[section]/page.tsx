import Link from "next/link";
import { notFound } from "next/navigation";
import { Prisma } from "@prisma/client";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { securityEvents } from "@/lib/security-events";

async function inventory(section: string, publishedOnly: boolean) {
  switch(section) {
    case "media": {
      const rows=await prisma.cmsMedia.findMany({orderBy:{createdAt:"desc"},take:100});
      return {title:"Media Library",columns:["Name","Type","Bytes"],rows:rows.map(r=>[r.name,r.mime,String(r.size)]),href:"/admin/website-content"};
    }
    case "publishing": {
      const where = publishedOnly ? { published: { not: Prisma.DbNull }, withdrawn: false } : undefined;
      const rows=await prisma.cmsDocument.findMany({where,orderBy:{updatedAt:"desc"},take:100});
      return {title:publishedOnly ? "Published content" : "Publishing",columns:["Document","Type","Status","Version"],
        rows:rows.map(r=>[r.id,r.kind,r.withdrawn ? "Unpublished" : r.published !== null ? "Published" : "Draft",String(r.version)]),href:"/admin/website-content"};
    }
    case "audit-log": {
      const [history, security] = await Promise.all([
        prisma.cmsHistory.findMany({orderBy:{createdAt:"desc"},take:100}),
        securityEvents(),
      ]);
      const rows = [...history.map(r => [r.createdAt.toISOString(), "Publishing", `${r.kind}/${r.id}`, r.action]),
        ...security.map(r => [r.at, r.portal, r.actor, r.action])]
        .sort((a,b) => b[0].localeCompare(a[0])).slice(0,100);
      return {title:"Audit Logs",columns:["Time (UTC)","Area", "Document or account ID","Action"],rows};
    }
    case "integrations":
      return {title:"Integrations",columns:["Service","Local configuration"],rows:[
        ["Resend",process.env.RESEND_API_KEY && process.env.LEAD_DIGEST_FROM ? "Sender settings present":"Sender settings required"],
        ["WordPress",process.env.WORDPRESS_API_URL ? "Endpoint configured":"Endpoint unavailable"],
      ]};
    default:return notFound();
  }
}
export default async function Page({params,searchParams}:{params:Promise<{section:string}>;searchParams:Promise<{status?:string}>}){
  if((await getSession())?.role!=="ADMIN")notFound();
  const {section}=await params;
  const publishedOnly=section === "publishing" && (await searchParams).status === "published";
  const view=await inventory(section,publishedOnly);
  return <main className="mx-auto max-w-6xl space-y-6 p-6"><h1 className="text-3xl font-bold">{view.title}</h1>
    {view.href && <Link href={view.href} className="inline-block rounded-lg bg-orange-700 px-4 py-2 text-white">Open editor</Link>}
    {publishedOnly && <Link href="/admin/publishing" className="ml-4 inline-block font-semibold text-orange-800 underline">Show all content</Link>}
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={view.title}><table className="w-full text-left"><thead><tr>{view.columns.map(c=><th scope="col" className="border-b p-3" key={c}>{c}</th>)}</tr></thead>
    <tbody>{view.rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j} className="border-b p-3">{cell}</td>)}</tr>)}</tbody></table></div>
    {!view.rows.length && <p>No matching records.</p>}</main>;
}
