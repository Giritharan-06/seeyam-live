import "server-only";
import { getSession, portalRole } from "./auth";
import { prisma } from "./db";
import { z } from "zod";

export const permissions = z.enum(["view", "create", "edit", "delete", "export", "assign", "manage"]);
export const grantSchema = z.object({
  scope: z.enum(["assigned", "all", "read-only"]),
  permissions: z.array(permissions),
});
export async function leadAccess(action: z.infer<typeof permissions>, id?: string) {
  const user = await getSession();
  if (!user) throw new Error("Sign in required.");
  const role = portalRole(user);
  if (role === "SUPER_ADMIN" || role === "MARKETING_ADMIN") return { user, ids: undefined };
  const record = await prisma.siteSetting.findUnique({where:{key:"leadGrant:"+user.id}});
  const defaults = role === "CLIENT_ADMIN" ? {scope:"all",permissions:permissions.options} : {scope:"assigned",permissions:["view"]};
  const grant = grantSchema.parse(record?.value ?? defaults);
  if (action === "manage" && role === "CLIENT_ADMIN" &&
    (grant.scope !== "all" || permissions.options.some(permission => !grant.permissions.includes(permission)))) {
    throw new Error("Unrestricted administrator access is required to change other accounts.");
  }
  if (!grant.permissions.includes(action) || (grant.scope === "read-only" && action !== "view"))
    throw new Error("Lead permission required.");
  if (grant.scope !== "assigned") return {user, ids:undefined};
  const prefix = "leadOwner:";
  const assigned = await prisma.siteSetting.findMany({where:{key:{startsWith:prefix},value:{equals:user.id}},select:{key:true}});
  const ids = assigned.map(row=>row.key.slice(prefix.length));
  if ((id && !ids.includes(id)) || action === "create") throw new Error("Assigned lead required.");
  return {user, ids};
}
