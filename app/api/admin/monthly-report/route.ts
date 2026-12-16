import { leadAccess } from "@/lib/lead-access";
import {operationsUser} from "@/lib/operations/store";
import {prisma} from "@/lib/db";
import {leadMonth,leadReportFilter,reportAssignee} from "@/lib/lead-period";
import { csvCell, leadWorkbook } from "@/lib/lead-spreadsheet";
export async function GET(request:Request) {
  if (!await operationsUser("reports")) return new Response(null,{status:403});
  const access = await leadAccess("export").catch(()=>null);
  if (!access) return new Response(null,{status:403});
  const query = new URL(request.url).searchParams;
  const {month}=leadMonth(query.get("month") || undefined);
  const assignee = await reportAssignee(query);
  const rows=await prisma.lead.findMany({where:{...leadReportFilter(query),AND:assignee,id:access.ids && {in:access.ids}},orderBy:{createdAt:"asc"},select:{createdAt:true,status:true,source:true,fullName:true,course:{select:{title:true}},branch:{select:{name:true}}}});
  const records=[["Date (Chennai)","Name","Course","Campus","Source / campaign","Status"],...rows.map(r=>[r.createdAt.toLocaleString("en-IN",{timeZone:"Asia/Kolkata"}),r.fullName,r.course?.title||"",r.branch?.name||"",r.source||"",r.status])];
  const xlsx = query.get("format") === "xlsx";
  const extension = xlsx ? "xlsx" : "csv";
  const body = xlsx ? await leadWorkbook(records) : "\ufeff"+records.map(row=>row.map(csvCell).join(",")).join("\r\n");
  return new Response(body,{headers:{"Content-Type":xlsx ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" : "text/csv;charset=utf-8","Content-Disposition":`attachment; filename="seeyam-leads-${month}.${extension}"`,"Cache-Control":"private, no-store"}});
}
