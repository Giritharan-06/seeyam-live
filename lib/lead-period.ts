export function leadMonth(input?: string) {
  const now = new Date(Date.now() + 19800000).toISOString().slice(0, 7);
  const month = input && /^\d{4}-(0[1-9]|1[012])$/.test(input) ? input : now;
  const start = new Date(month + "-01T00:00:00+05:30");
  const [year, index] = month.split("-").map(Number);
  const end = new Date(Date.UTC(year, index, 1) - 19800000);
  return { month, createdAt: {gte:start, lt:end} };
}
import { LeadStatus, type Prisma } from "@prisma/client";
import { prisma } from "./db";

export async function reportAssignee(query: URLSearchParams): Promise<Prisma.LeadWhereInput> {
  const assignee = query.get("assignee")?.slice(0,100);
  if (!assignee) return {};
  const prefix = "leadOwner:";
  const settings = await prisma.siteSetting.findMany({where:{key:{startsWith:prefix},value:{equals:assignee}},select:{key:true}});
  return {id:{in:settings.map(row=>row.key.slice(prefix.length))}};
}

export function leadReportFilter(query: URLSearchParams): Prisma.LeadWhereInput {
  const from = query.get("from");
  const to = query.get("to");
  const validDate = (value: string | null): value is string => !!value &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(value+"T00:00:00Z").toJSON()?.slice(0,10) === value;
  const createdAt = validDate(from) && validDate(to) && from <= to
    ? {gte:new Date(from+"T00:00:00+05:30"),lt:new Date(+new Date(to+"T00:00:00+05:30") + 86400000)}
    : leadMonth(query.get("month") || undefined).createdAt;
  const status = query.get("status") as LeadStatus | null;
  const source = query.get("source")?.trim().slice(0,120);
  return {createdAt,courseId:query.get("course") || undefined,
    status:status && Object.values(LeadStatus).includes(status) ? status : undefined,
    source:source ? {contains:source,mode:"insensitive"} : undefined};
}
