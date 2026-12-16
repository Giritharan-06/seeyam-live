import { leadAccess } from "@/lib/lead-access";
import { leadMonth, leadReportFilter, reportAssignee } from "@/lib/lead-period";
import {notFound} from "next/navigation";
import Link from "next/link";
import { areas } from "@/lib/operations/areas";
import { operationsData,operationsUser } from "@/lib/operations/store";
import { prisma } from "@/lib/db";
import ReportMetrics from "@/components/admin/ReportMetrics";
import OperationsEditor from "@/components/admin/OperationsEditor";

export const dynamic = "force-dynamic";

export default async function Operations({params,searchParams}:{params:Promise<{area:string}>;searchParams:Promise<Record<string,string>>}){
 const {area}=await params;
 if (area !== "reports" && area !== "notifications") notFound();
 const user=await operationsUser(area);
 if(!user)return <main className="p-8"><h1 className="text-2xl font-bold">Access restricted</h1><p className="mt-2">An authorized staff account is required for this workspace.</p><Link className="mt-4 inline-block text-blue-700" href="/admin">Back to dashboard</Link></main>;
 try {
  if(area==="reports"){
   const query=new URLSearchParams(await searchParams);
   const {month}=leadMonth(query.get("month") || undefined);
   const filters=leadReportFilter(query);
   const assignee=await reportAssignee(query);
   const {ids}=await leadAccess("view");
   const id=ids && {in:ids};
   const [statuses, sources, campaigns] = await Promise.all([
     prisma.lead.groupBy({ where:{...filters,id,AND:assignee}, by: ["status"], _count: { _all: true }, orderBy: { status: "asc" } }),
     prisma.lead.groupBy({ where:{...filters,id,AND:assignee}, by: ["source"], _count: { _all: true }, orderBy: { _count: { source: "desc" } } }),
     prisma.lead.groupBy({where:{...filters,id,AND:[assignee,{source:{contains:" · Campaign: "}}]},by:["source","status"],_count:{_all:true}}),
   ]);
   const courses=await prisma.course.findMany({select:{id:true,title:true},orderBy:{title:"asc"}});
   const staff=await prisma.user.findMany({where:{role:"COUNSELOR"},select:{id:true,name:true},orderBy:{name:"asc"}});
   return <ReportMetrics staff={staff} month={month} query={query} courses={courses} campaigns={campaigns.map(r=>({campaign:r.source!.split(" · Campaign: ").slice(1).join(" · Campaign: "),status:r.status,count:r._count._all}))}
     statuses={statuses.map(({ status, _count }) => ({ label: status, count: _count._all }))}
     sources={sources.map(({ source, _count }) => ({ label: source?.trim() || "Unspecified", count: _count._all }))}
   />;
  }
  const data=await operationsData(area,user.id);
  return <OperationsEditor key={area} area={area} {...data} canEdit={area!=="notifications"||user.role==="ADMIN"}/>;
 }catch{
  return <main className="p-6"><h1 className="text-2xl font-bold">{area==="reports"?"Reports":areas[area].title}</h1><p role="alert" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">Operations data could not load. Check the database connection and confirm the operations migration has been applied.</p></main>;
 }
}
