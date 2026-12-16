import "server-only";
import { prisma } from "./db";
import { leadAccess } from "./lead-access";

export async function leadNotices() {
  const access = await leadAccess("view").catch(()=>null);
  if (!access) return [];
  const {user,ids} = access;
  const today = new Date(Date.now()+19800000).toISOString().slice(0,10);
  const prefix = "leadFollowUp:";
  const [recent, reminders] = await Promise.all([
    prisma.lead.findMany({where:{id:ids && {in:ids},status:"NEW",createdAt:{gte:new Date(Date.now()-7*86400000)}},
      select:{id:true},orderBy:{createdAt:"desc"},take:20}),
    prisma.siteSetting.findMany({
      where:{key:ids ? {in:ids.map(id=>prefix+id)} : {startsWith:prefix},value:{lte:today}},
      orderBy:{value:"asc"},take:20,
    }),
  ]);
  const items = [
    ...recent.map(lead => ({id:"new-"+lead.id,title:"New enquiry",body:"Open Leads to review the enquiry."})),
    ...reminders.flatMap(row => typeof row.value === "string" ? [{
      id:"due-"+row.key.slice(prefix.length)+"-"+row.value,
      title:row.value < today ? "Overdue follow-up" : "Follow-up due today",
      body:"Open Follow-ups & Reminders to review the schedule.",
    }] : []),
  ];
  const reads = await prisma.siteSetting.findMany({where:{key:{in:items.map(item=>"leadNoticeRead:"+user.id+":"+item.id)}},select:{key:true}});
  const readKeys = new Set(reads.map(row=>row.key));
  return items.map(item=>({...item,unread:!readKeys.has("leadNoticeRead:"+user.id+":"+item.id)}));
}
