"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { leadAccess } from "@/lib/lead-access";

export async function getLeadWorkflow(id: string) {
  await leadAccess("view", id);
  const [owner, reminder, assignment, context, canDelete] = await Promise.all([
    prisma.siteSetting.findUnique({where:{key:"leadOwner:"+id}}),
    prisma.siteSetting.findUnique({where:{key:"leadFollowUp:"+id}}),
    leadAccess("assign", id).catch(()=>null),
    prisma.siteSetting.findUnique({where:{key:"leadContext:"+id}}),
    leadAccess("delete",id).then(()=>true).catch(()=>false),
  ]);
  const staff = assignment ? await prisma.user.findMany({
    where:{role:"COUNSELOR",active:true}, select:{id:true,name:true}, orderBy:{name:"asc"},
  }) : null;
  return {canDelete,context:context?.value as {city?:string;district?:string;state?:string;landingPage?:string;referrer?:string;device?:"mobile"|"tablet"|"desktop"|"unknown";utm?:Record<string,string>;coordinates?:{latitude:number;longitude:number}} | null | undefined,owner:typeof owner?.value==="string"?owner.value:"", date:typeof reminder?.value==="string"?reminder.value:"",staff};
}

export async function assignLead(id: string, assignee: string) {
  try {
    await leadAccess("assign", id);
    await prisma.$transaction(async tx => {
      await tx.lead.findUniqueOrThrow({where:{id},select:{id:true}});
      const key = "leadOwner:"+id;
      if (!assignee) {
        await tx.siteSetting.deleteMany({where:{key}});
        return;
      }
      const user = await tx.user.findFirst({where:{id:assignee,role:"COUNSELOR",active:true},select:{id:true}});
      if (!user) throw new Error("Select an active staff member.");
      await tx.siteSetting.upsert({where:{key},create:{key,value:user.id},update:{value:user.id}});
    });
    revalidatePath("/admin/leads");
    return {ok:true,message:"Lead assignment saved."};
  } catch {
    return {ok:false,message:"Assignment could not be saved. Check your permissions and choose an active staff member."};
  }
}

export async function removeLead(id: string) {
  try {
    await leadAccess("delete", id);
    await prisma.$transaction(async tx => {
      await tx.lead.delete({where:{id}});
      await tx.siteSetting.deleteMany({where:{key:{in:["leadOwner:"+id,"leadFollowUp:"+id,"leadContext:"+id]}}});
    });
    revalidatePath("/admin/leads");
    return {ok:true,message:"Lead deleted."};
  } catch {
    return {ok:false,message:"The lead could not be deleted. Check your access and linked records."};
  }
}
