"use server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { grantSchema, leadAccess } from "@/lib/lead-access";
import { revalidatePath } from "next/cache";

export async function saveLeadGrant(form: FormData) {
  if ((await getSession())?.role !== "ADMIN") throw new Error("Administrator access required.");
  await leadAccess("manage");
  const id = String(form.get("id"));
  if (id === "usr-admin-1" && process.env.SEEYAM_PORTAL !== "marketing") throw new Error("Marketing access required.");
  if (id !== "usr-admin-1") await prisma.user.findFirstOrThrow({where:{id,role:"COUNSELOR"}});
  const value = grantSchema.parse({scope:form.get("scope"),permissions:form.getAll("permission")});
  const key = "leadGrant:"+id;
  await prisma.siteSetting.upsert({where:{key},create:{key,value},update:{value}});
  revalidatePath("/admin/counselors");
}
